<?php
// 申し込みフォームの受け口。内容をメールで送るだけで、サーバーには保存しない
declare(strict_types=1);
header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');
function out(int $code, bool $ok): void { http_response_code($code); echo json_encode(['ok' => $ok]); exit; }

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') out(405, false);
$c = @include __DIR__ . '/mail-config.php';
if (!is_array($c) || empty($c['to']) || empty($c['from'])) out(500, false);
$origin = parse_url($_SERVER['HTTP_ORIGIN'] ?? $_SERVER['HTTP_REFERER'] ?? '', PHP_URL_HOST);
if ($origin !== 'saiyo-lp.willc.co.jp') out(403, false);
if (($_POST['fax_number'] ?? '') !== '') out(200, true); // 人には見えない欄。埋まっていれば迷惑送信とみなして送らない

$line = function (string $k, int $max): string {
  $v = $_POST[$k] ?? ''; if (!is_string($v) || !mb_check_encoding($v, 'UTF-8')) return '';
  return mb_substr(trim((string) preg_replace('/[\x00-\x1F\x7F\x{2028}\x{2029}]+/u', ' ', $v)), 0, $max);
};
$company = $line('company', 100); $name = $line('name', 60); $email = $line('email', 200); $tel = $line('tel', 30); $job = $line('job', 200); $url = $line('url', 300);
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
  '「最強の採用LP制作」のページから、申し込みがありました。',
  '2営業日以内に、メールでご連絡ください（ページにそう書いています）。', '',
  '会社名：' . $company, 'お名前：' . $name, 'メール：' . $email, '電話番号：' . $or($tel), '募集したい職種：' . $or($job), '今のホームページ：' . $or($url),
  '写真：' . (($_POST['shoot'] ?? '0') === '1' ? '撮影も頼む（＋10万円）' : '写真がある'), '',
  '受付：' . (new DateTime('now', new DateTimeZone('Asia/Tokyo')))->format('Y/m/d H:i'),
  'このメールに返信すると、申し込んだ方へ直接届きます。',
]);
mb_language('uni'); mb_internal_encoding('UTF-8');
$ok = mb_send_mail($c['to'], '【採用LP】申し込み：' . $company, $body, 'From: ' . mb_encode_mimeheader('採用LP 申し込みフォーム') . ' <' . $c['from'] . ">\r\nReply-To: " . $email, '-f' . $c['from']);
out($ok ? 200 : 500, (bool) $ok);
