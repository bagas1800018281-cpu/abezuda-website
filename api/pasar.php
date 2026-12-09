<?php
/**
 * GET api/pasar.php
 * Harga indikatif untuk pita "Harga Pasar".
 * Sumber: gold-api.com (emas & perak), ExchangeRate-API (kurs valas harian), CoinGecko (kripto, % 24 jam).
 * Cache 60 detik. Bila penyedia gagal, data terakhir yang tersimpan tetap dikirim.
 */
declare(strict_types=1);
require __DIR__ . '/_lib.php';

const TTL = 60;
[$cached, $age] = ajk_cache_get('pasar.json');
if ($cached && $age !== null && $age <= TTL) ajk_json($cached, 30);

$lock = ajk_lock('pasar');
if ($lock === false && $cached) ajk_json($cached, 15); // proses lain sedang memperbarui

$items = [];
$sumber = [];

// 1) Logam mulia
foreach (['XAU' => 'XAUUSD', 'XAG' => 'XAGUSD'] as $sym => $nama) {
    $j = ajk_get_json('https://api.gold-api.com/price/' . $sym);
    if ($j && isset($j['price']) && is_numeric($j['price'])) {
        $items[$nama] = ['n' => $nama, 'p' => (float) $j['price'], 'd' => 2, 'g' => 'logam'];
        $sumber['gold-api.com'] = true;
    }
}

// 2) Valas (kurs harian)
$j = ajk_get_json('https://open.er-api.com/v6/latest/USD');
if ($j && ($j['result'] ?? '') === 'success' && isset($j['rates'])) {
    $r = $j['rates'];
    $fx = [
        ['EURUSD', 'EUR', true, 5], ['GBPUSD', 'GBP', true, 5], ['USDJPY', 'JPY', false, 3],
        ['AUDUSD', 'AUD', true, 5], ['USDCHF', 'CHF', false, 5], ['USDIDR', 'IDR', false, 0],
    ];
    foreach ($fx as [$nama, $kode, $balik, $dec]) {
        if (!empty($r[$kode])) {
            $p = $balik ? 1 / (float) $r[$kode] : (float) $r[$kode];
            $items[$nama] = ['n' => $nama, 'p' => $p, 'd' => $dec, 'g' => 'valas'];
        }
    }
    $sumber['ExchangeRate-API'] = true;
}

// 3) Kripto
$ids = ['bitcoin' => 'BTCUSD', 'ethereum' => 'ETHUSD', 'solana' => 'SOLUSD', 'binancecoin' => 'BNBUSD', 'ripple' => 'XRPUSD', 'dogecoin' => 'DOGEUSD'];
$j = ajk_get_json('https://api.coingecko.com/api/v3/simple/price?ids=' . implode(',', array_keys($ids)) . '&vs_currencies=usd&include_24hr_change=true');
if ($j) {
    foreach ($ids as $id => $nama) {
        if (isset($j[$id]['usd'])) {
            $p = (float) $j[$id]['usd'];
            $items[$nama] = ['n' => $nama, 'p' => $p, 'd' => $p < 1 ? 5 : 2, 'c' => isset($j[$id]['usd_24h_change']) ? round((float) $j[$id]['usd_24h_change'], 2) : null, 'g' => 'kripto'];
        }
    }
    $sumber['CoinGecko'] = true;
}

if (!$items) {
    if ($cached) ajk_json($cached + ['basi' => true], 15);
    ajk_json(['ok' => false, 'harga' => []], 15);
}

// Perubahan harian logam & valas: dibanding harga terakhir hari sebelumnya (WIB)
$tz = new DateTimeZone('Asia/Jakarta');
$hari = (new DateTime('now', $tz))->format('Y-m-d');
[$ref] = ajk_cache_get('ref-harian.json');
$ref = is_array($ref) ? $ref : ['tgl' => $hari, 'tutup' => [], 'akhir' => []];
if (($ref['tgl'] ?? '') !== $hari) {
    $ref = ['tgl' => $hari, 'tutup' => $ref['akhir'] ?? [], 'akhir' => []];
}
foreach ($items as $nama => &$it) {
    if ($it['g'] === 'kripto') continue;
    $ref['akhir'][$nama] = $it['p'];
    $tutup = $ref['tutup'][$nama] ?? null;
    $it['c'] = $tutup ? round(($it['p'] - $tutup) / $tutup * 100, 2) : null;
}
unset($it);
ajk_cache_put('ref-harian.json', $ref);

$urutan = ['XAUUSD', 'XAGUSD', 'EURUSD', 'GBPUSD', 'USDJPY', 'AUDUSD', 'USDCHF', 'USDIDR', 'BTCUSD', 'ETHUSD', 'SOLUSD', 'BNBUSD', 'XRPUSD', 'DOGEUSD'];
$harga = [];
foreach ($urutan as $n) if (isset($items[$n])) $harga[] = $items[$n];

$out = [
    'ok'      => true,
    't'       => time(),
    'harga'   => $harga,
    'sumber'  => array_keys($sumber),
    'catatan' => 'Harga indikatif dan dapat tertunda; kurs valas diperbarui harian. Bukan harga transaksi.',
];
ajk_cache_put('pasar.json', $out);
ajk_json($out, 30);
