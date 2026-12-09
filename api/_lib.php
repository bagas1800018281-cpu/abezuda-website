<?php
/**
 * Utilitas bersama untuk api/pasar.php dan api/kalender.php
 * - Mengambil data dari penyedia publik (server ke server, tanpa masalah CORS)
 * - Menyimpan cache di folder api/cache agar penyedia tidak dipanggil terlalu sering
 */
declare(strict_types=1);

const AJK_UA = 'PT-ABEZUDA-JAYA-KAPITAL-Website/1.0 (+mailto:abezuda@gmail.com)';

function ajk_get(string $url, int $timeout = 8)
{
    $mock = getenv('AJK_MOCK_DIR'); // hanya untuk pengujian lokal
    if ($mock) {
        $f = rtrim($mock, '/') . '/' . md5($url) . '.json';
        return is_file($f) ? file_get_contents($f) : false;
    }
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT        => $timeout,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_USERAGENT      => AJK_UA,
            CURLOPT_HTTPHEADER     => ['Accept: application/json'],
        ]);
        $body = curl_exec($ch);
        $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        return ($body !== false && $code >= 200 && $code < 300) ? $body : false;
    }
    $ctx = stream_context_create(['http' => [
        'timeout' => $timeout,
        'header'  => "User-Agent: " . AJK_UA . "\r\nAccept: application/json\r\n",
    ]]);
    $body = @file_get_contents($url, false, $ctx);
    return $body === false ? false : $body;
}

function ajk_get_json(string $url, int $timeout = 8)
{
    $raw = ajk_get($url, $timeout);
    if ($raw === false) return null;
    $j = json_decode($raw, true);
    return is_array($j) ? $j : null;
}

function ajk_cache_path(string $name): string
{
    $dir = __DIR__ . '/cache';
    if (!is_dir($dir)) @mkdir($dir, 0755, true);
    return $dir . '/' . $name;
}

/** Mengembalikan [data, umur_detik] atau [null, null] bila belum ada. */
function ajk_cache_get(string $name): array
{
    $f = ajk_cache_path($name);
    if (!is_file($f)) return [null, null];
    $data = json_decode((string) file_get_contents($f), true);
    return [is_array($data) ? $data : null, time() - (int) filemtime($f)];
}

function ajk_cache_put(string $name, array $data): void
{
    $f = ajk_cache_path($name);
    $tmp = $f . '.' . getmypid() . '.tmp';
    if (@file_put_contents($tmp, json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)) !== false) {
        @rename($tmp, $f);
    }
}

/** Kunci sederhana agar hanya satu proses yang memperbarui cache pada satu waktu. */
function ajk_lock(string $name)
{
    $h = @fopen(ajk_cache_path($name . '.lock'), 'c');
    if (!$h) return null;
    if (!flock($h, LOCK_EX | LOCK_NB)) { fclose($h); return false; }
    return $h;
}

function ajk_json(array $data, int $maxAge): void
{
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: public, max-age=' . $maxAge);
    header('X-Content-Type-Options: nosniff');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
