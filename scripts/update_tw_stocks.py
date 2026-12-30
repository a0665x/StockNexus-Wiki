"""Refresh the offline issuer lookup. Only public codes and short names are kept."""
import json
from pathlib import Path
import re
from urllib.request import urlopen

FEEDS = {
    'TWSE': ('https://openapi.twse.com.tw/v1/opendata/t187ap03_L',
             '出表日期', '公司代號', '公司簡稱'),
    'TPEX': ('https://www.tpex.org.tw/openapi/v1/mopsfin_t187ap03_O',
             'Date', 'SecuritiesCompanyCode', 'CompanyAbbreviation'),
}
TARGET = Path(__file__).resolve().parents[1] / 'news_atlas' / 'tw_stocks.json'


def build(fetch):
    stocks, sources = {}, {}
    for market, (url, date, code, name) in FEEDS.items():
        rows = fetch(url)
        if not rows:
            raise ValueError(f'Empty {market} directory')
        sources[market] = {'url': url, 'roc_date': rows[0][date]}
        for row in rows:
            symbol, label = row[code].strip(), row[name].strip()
            if not re.fullmatch('[0-9]{4,6}', symbol) or not label or symbol in stocks:
                raise ValueError(f'Invalid or duplicate {market} issuer {symbol}')
            stocks[symbol] = [market, label]
    return {'sources': sources, 'stocks': dict(sorted(stocks.items()))}


def download(url):
    with urlopen(url, timeout=30) as response:
        return json.load(response)


if __name__ == '__main__':
    data = build(download)
    temporary = TARGET.with_suffix('.json.tmp')
    temporary.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':'))+'\n', encoding='utf8')
    temporary.replace(TARGET)
    print(len(data['stocks']), 'companies')
