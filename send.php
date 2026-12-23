<?php
// 申し込みフォームの受け口。内容をメールで送るだけで、サーバーには保存しない
declare(strict_types=1);
header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');
function out(int $code, bool $ok, array $more = []): void { http_response_code($code); echo json_encode(['ok' => $ok] + $more); exit; }

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') out(405, false);
$c = @include __DIR__ . '/mail-config.php';
if (!is_array($c) || empty($c['to']) || empty($c['from']) || empty($c['host'])) out(500, false);
define('HOST', $c['host']); // このサイトのドメイン（mail-config.php で決める）
$origin = parse_url($_SERVER['HTTP_ORIGIN'] ?? $_SERVER['HTTP_REFERER'] ?? '', PHP_URL_HOST);
if ($origin !== HOST) out(403, false);
if (($_POST['fax_number'] ?? '') !== '') out(200, true); // 人には見えない欄。埋まっていれば迷惑送信とみなして送らない

$line = function (string $k, int $max): string {
  $v = $_POST[$k] ?? ''; if (!is_string($v) || !mb_check_encoding($v, 'UTF-8')) return '';
  return mb_substr(trim((string) preg_replace('/[\x00-\x1F\x7F\x{2028}\x{2029}]+/u', ' ', $v)), 0, $max);
};
$company = $line('company', 100); $name = $line('name', 60); $email = $line('email', 200); $tel = $line('tel', 30); $job = $line('job', 200); $url = $line('url', 300); $q = $line('q', 1000);
$talk = ($_POST['want'] ?? '0') === '1'; $kind = $talk ? '相談' : '申し込み'; // 1＝まず相談したい
if ($company === '' || $name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || ($_POST['pp'] ?? '') === '') out(422, false);

// 同じ相手からの連続送信は、10分に5回まで
$f = sys_get_temp_dir() . '/saiyolp_' . hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . __DIR__);
$h = @fopen($f, 'c+');
if ($h) {
  flock($h, LOCK_EX);
  $t = array_filter(explode(',', (string) stream_get_contents($h)), fn($x) => (int) $x > time() - 600);
  if (count($t) >= 5) { fclose($h); out(429, false); }
  $t[] = time(); ftruncate($h, 0); rewind($h); fwrite($h, implode(',', $t)); fclose($h);
}

$or = fn(string $v): string => $v === '' ? '（未記入）' : $v;
$body = implode("\n", [
  '「最強の採用サイト制作」' . ($c['label'] ?? '') . 'のページから、' . $kind . 'がありました。',
  '2営業日以内に、メールでご連絡ください（ページにそう書いています）。', '',
  '会社名：' . $company, 'お名前：' . $name, 'メール：' . $email, '電話番号：' . $or($tel), '募集したい職種：' . $or($job), '今のホームページ：' . $or($url),
  $talk ? '相談したいこと：' . $or($q) . "\n" . '※返信には「御社なら最初の画面で何を見せるか」も一言添えてください（ページでお約束しています）。' : '写真：' . (($_POST['shoot'] ?? '0') === '1' ? '撮影も頼む（＋10万円）' : '写真がある'), '',
  '受付：' . (new DateTime('now', new DateTimeZone('Asia/Tokyo')))->format('Y/m/d H:i'),
  'このメールに返信すると、' . ($talk ? '相談した' : '申し込んだ') . '方へ直接届きます。',
]);
// Xserver の mail() は、同じサーバーに載っているドメイン（willc.co.jp、w-ace.co.jp など）宛てを
// 外へ出さず、サーバー内で処理してしまう。そのため、宛先の受信サーバー（MX）へ直接渡す。受け取りの返事が確認できたときだけ「成功」とする
function deliver(string $to, string $from, string $data, string $mx = 'smtp.google.com'): bool {
  $s = @stream_socket_client("tcp://$mx:25", $no, $er, 10);
  if (!$s) { error_log("saiyo-lp form: connect $no"); return false; }
  stream_set_timeout($s, 15);
  $say = function (?string $cmd, int $want) use ($s): void {
    if ($cmd !== null) fwrite($s, $cmd . "\r\n");
    do { $l = fgets($s, 1024); if ($l === false) throw new RuntimeException('no reply'); } while (isset($l[3]) && $l[3] === '-');
    if ((int) substr($l, 0, 3) !== $want) throw new RuntimeException(trim($l));
  };
  try {
    $say(null, 220); $say('EHLO ' . HOST, 250); $say('STARTTLS', 220);
    stream_context_set_option($s, 'ssl', 'peer_name', $mx);
    if (!stream_socket_enable_crypto($s, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) throw new RuntimeException('tls');
    $say('EHLO ' . HOST, 250); $say("MAIL FROM:<$from>", 250); $say("RCPT TO:<$to>", 250); $say('DATA', 354);
    $say($data . "\r\n.", 250); @fwrite($s, "QUIT\r\n"); fclose($s); return true;
  } catch (RuntimeException $e) { error_log('saiyo-lp form: ' . $e->getMessage()); @fclose($s); return false; }
}
mb_internal_encoding('UTF-8');
$enc = fn(string $v): string => mb_encode_mimeheader($v, 'UTF-8', 'B', "\r\n");
// 直接渡すべき宛先なら、その受信サーバーの名前を返す。対象は Google Workspace を使う会社と、このサーバーに載っているドメイン
function direct_mx(string $email): ?string {
  $d = strtolower(substr((string) strrchr($email, '@'), 1));
  if ($d === '' || $d === 'gmail.com' || !@getmxrr($d, $hosts, $w) || !$hosts) return null;
  array_multisort($w, $hosts); $mx = strtolower(rtrim($hosts[0], '.')); $here = gethostbyname(HOST);
  if (preg_match('/(^|\.)(google|googlemail)\.com$/', $mx)) return $mx;
  return gethostbyname($d) === $here && gethostbyname($mx) !== $here ? $mx : null;
}
$mail = fn(string $to, string $fromName, string $replyTo, string $subject, string $text, array $more = []): array => [
  'head' => array_merge(['Date: ' . date('r'), 'Message-ID: <' . bin2hex(random_bytes(12)) . '@' . HOST . '>',
    'From: ' . $enc($fromName) . ' <' . $c['from'] . '>', 'Reply-To: <' . $replyTo . '>',
    'MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64'], $more),
  'to' => $to, 'subject' => $enc($subject), 'body' => rtrim(chunk_split(base64_encode($text), 76, "\r\n")),
];
$direct = fn(array $m, string $mx = 'smtp.google.com'): bool => deliver($m['to'], $c['from'], implode("\r\n", array_merge($m['head'], ['To: <' . $m['to'] . '>', 'Subject: ' . $m['subject'], '', $m['body']])), $mx);

// 1. 営業チームへの通知。これが届いたときだけ、画面に「受け付けました」と出す
if (!$direct($mail($c['to'], '採用サイト制作 申し込みフォーム', $email, '【採用サイト制作' . ($c['label'] ?? '') . '】' . $kind . '：' . $company, $body))) out(502, false);

// 2. 申し込んだ方への確認メール。送れなくても申し込みは成立しているので、記録だけして先へ進む
//    他人のアドレスを入れて迷惑メールに使われないよう、入力内容は載せない。名前も、URLなどが混ざっていれば載せない
$key = sys_get_temp_dir() . '/saiyolp_r2_' . hash('sha256', strtolower($email) . __DIR__);
$via = 'skip';
if (!is_file($key) || filemtime($key) < time() - 600) { // 同じアドレスへは10分に1通まで
  @touch($key);
  $hello = mb_strlen($name) <= 30 && !preg_match('~[/:@.．。<>]|www|http~iu', $name) ? $name . " 様\n\n" : '';
  $reply = $mail($email, 'ウィルク株式会社', $c['to'], $talk ? '【最強の採用サイト制作】ご相談を受け付けました' : '【最強の採用サイト制作】お申し込みを受け付けました', $hello . implode("\n", $talk ? [
    '「最強の採用サイト制作」についてご相談いただき、ありがとうございます。',
    '2営業日以内に、メールでお答えします。御社なら最初の画面で何を見せるか、その案も添えます。ご相談に費用はかかりません。', '',
    'ご不明な点は、このメールにそのままご返信ください。', '',
    'ウィルク株式会社', 'https://' . HOST . '/',
  ] : [
    '「最強の採用サイト制作」にお申し込みいただき、ありがとうございます。',
    '2営業日以内に、作る内容と費用をメールでお送りします。',
    'ご契約は、お送りする内容と費用をご確認いただいたあとになります。お申し込みの時点では、費用はかかりません。', '',
    'ご不明な点は、このメールにそのままご返信ください。', '',
    'ウィルク株式会社', 'https://' . HOST . '/',
  ]), ['Auto-Submitted: auto-replied']);
  $mx = direct_mx($email);
  if ($mx !== null && $direct($reply, $mx)) $via = 'direct';
  else $via = @mail($email, $reply['subject'], $reply['body'], implode("\r\n", $reply['head']), '-f' . $c['from']) ? 'relay' : 'failed';
  if ($via === 'failed') { error_log('saiyo-lp form: confirmation not sent'); @unlink($key); }
}
out(200, true, ['confirm' => $via]); // confirm は送り方の記録（direct＝相手の受信サーバーが受け取った／relay＝サーバーに任せた）
