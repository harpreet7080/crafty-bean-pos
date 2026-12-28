with open('index.html', 'r', encoding='utf-8') as f:
    text = f.read()

start = text.find('<div class="analytics-period-filters"')
print(text[start:start+1000])
