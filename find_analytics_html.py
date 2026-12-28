with open('index.html', 'r', encoding='utf-8') as f:
    text = f.read()

start = text.find('id="page-analytics"')
if start != -1:
    print(text[start:start+2500])
else:
    print("page-analytics not found")
