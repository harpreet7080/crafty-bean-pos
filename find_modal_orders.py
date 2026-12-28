with open('index.html', 'r', encoding='utf-8') as f:
    text = f.read()

start = text.find('id="modal-orders-list"')
if start != -1:
    print(text[start:start+1200])
