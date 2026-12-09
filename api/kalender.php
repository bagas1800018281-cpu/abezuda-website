<?php
/**
 * GET api/kalender.php
 * Rilis data ekonomi berdampak tinggi (minggu berjalan) untuk bar "Berita Penting".
 * Sumber: feed kalender ekonomi ForexFactory (nfs.faireconomy.media). Cache 30 menit
 * — feed ini meminta agar tidak diunduh terlalu sering.
 */
declare(strict_types=1);
require __DIR__ . '/_lib.php';

const TTL = 1800;
[$feed, $age] = ajk_cache_get('ff-minggu.json');
if (!$feed || $age === null || $age > TTL) {
    $lock = ajk_lock('kalender');
    if ($lock !== false) {
        $baru = ajk_get_json('https://nfs.faireconomy.media/ff_calendar_thisweek.json', 10);
        if ($baru) { $feed = $baru; ajk_cache_put('ff-minggu.json', $baru); }
    }
}
if (!$feed) ajk_json(['ok' => false, 'items' => []], 60);

$now = time();
$items = [];
foreach ($feed as $e) {
    if (($e['impact'] ?? '') !== 'High') continue;
    $ts = strtotime((string) ($e['date'] ?? ''));
    if (!$ts || $ts < $now - 7200 || $ts > $now + 8 * 86400) continue;
    $items[] = [
        'mata_uang'  => (string) ($e['country'] ?? ''),
        'judul'      => (string) ($e['title'] ?? ''),
        'ts'         => $ts,
        'perkiraan'  => (string) ($e['forecast'] ?? ''),
        'sebelumnya' => (string) ($e['previous'] ?? ''),
    ];
}
usort($items, fn($a, $b) => $a['ts'] <=> $b['ts']);
ajk_json(['ok' => true, 'sekarang' => $now, 'sumber' => 'ForexFactory', 'items' => $items], 300);
