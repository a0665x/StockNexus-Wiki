"""Build a compact, offline exchange lookup from the Nasdaq Trader symbol directory."""
import csv
import json
from pathlib import Path
import re
from urllib.request import urlopen

BASE = 'https://www.nasdaqtrader.com/dynamic/SymDir/'
TARGET = Path(__file__).resolve().parents[1] / 'news_atlas' / 'us_stocks.json'
# https://www.nasdaqtrader.com/trader.aspx?id=symboldirdefs and DTN2026-10
EXCHANGES = {'A': 'AMEX', 'N': 'NYSE', 'P': 'ARCA', 'Z': 'BATS', 'V': 'IEX', 'F': 'TXSE'}


def build(fetch):
    stocks, sources = {}, {}
    for filename in ('nasdaqlisted.txt', 'otherlisted.txt'):
        url = BASE + filename
        lines = fetch(url).strip().splitlines()
        if len(lines) < 3 or not lines[-1].startswith('File Creation Time:'):
            raise ValueError(f'Incomplete directory: {url}')
        sources[url] = lines.pop().split('|')[0].split(':', 1)[1].strip()
        for row in csv.DictReader(lines, delimiter='|', quoting=csv.QUOTE_NONE):
            if row['Test Issue'] != 'N':
                continue
            symbol = row.get('Symbol') or row['ACT Symbol']
            if not re.fullmatch('[A-Z0-9][A-Z0-9.-]{0,19}', symbol):
                continue  # Do not strip punctuation and accidentally alias a different stock.
            exchange = EXCHANGES[row['Exchange']] if 'Exchange' in row else 'NASDAQ'
            if symbol in stocks:
                raise ValueError(f'Duplicate symbol: {symbol}')
            stocks[symbol] = exchange
    if not {'NASDAQ', 'NYSE'} <= set(stocks.values()):
        raise ValueError('Missing primary exchanges')
    return {'sources': sources, 'stocks': dict(sorted(stocks.items()))}


def download(url):
    with urlopen(url, timeout=30) as response:
        return response.read().decode('utf-8-sig')


def save(data):
    temporary = TARGET.with_suffix('.json.tmp')
    temporary.write_text(json.dumps(data, separators=(',', ':'))+'\n', encoding='utf8')
    temporary.replace(TARGET)
    print(len(data['stocks']), 'symbols')


if __name__ == '__main__':
    save(build(download))
