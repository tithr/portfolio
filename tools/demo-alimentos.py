"""monta lp-demo-alimentos.js, a lista curta de alimentos da demonstração, com os valores do código do app.
Uso: python3 tools/demo-alimentos.py <pasta do app>   (a que tem nevy/Services/FoodDatabase.swift)"""
import re, sys, json, unicodedata
app = sys.argv[1].rstrip('/')
src = ''.join(open(f'{app}/nevy/Services/{f}').read() for f in ('FoodDatabase.swift', 'FoodDatabase+Brasil.swift'))
# nome no app: (nome em inglês, outras formas de escrever em inglês)
EN = {
 'arroz branco': ('rice', 'white rice'), 'arroz integral': ('brown rice', ''), 'feijão': ('beans', 'bean'), 'feijão preto': ('black beans', ''), 'peito de frango': ('chicken', 'grilled chicken,chicken breast'), 'carne bovina': ('beef', 'steak,meat'), 'carne moída': ('ground beef', ''),
 'tilápia': ('fish', ''), 'salmão': ('salmon', ''), 'atum': ('tuna', ''), 'ovo': ('egg', 'eggs,boiled egg,boiled eggs'), 'ovo frito': ('fried egg', 'fried eggs'), 'ovo mexido': ('scrambled egg', 'scrambled eggs'), 'omelete': ('omelette', 'omelet'),
 'macarrão': ('pasta', 'spaghetti,noodles'), 'batata': ('potato', 'potatoes'), 'batata doce': ('sweet potato', 'sweet potatoes'), 'batata frita': ('french fries', 'fries'), 'purê de batata': ('mashed potatoes', ''), 'cuscuz': ('couscous', ''), 'tapioca': ('tapioca', ''), 'tapioca com queijo': ('tapioca with cheese', ''),
 'pão francês': ('bread roll', 'bread,roll,rolls'), 'pão integral': ('whole wheat bread', 'whole grain bread'), 'pão de queijo': ('cheese bread', 'cheese breads'), 'pão na chapa': ('buttered toast', 'toast'), 'aveia': ('oats', 'oatmeal,oat'), 'granola': ('granola', ''), 'queijo': ('cheese', ''), 'queijo minas': ('minas cheese', ''),
 'leite': ('milk', ''), 'iogurte': ('yogurt', 'yoghurt'), 'iogurte grego': ('greek yogurt', ''), 'whey protein': ('whey protein', 'whey,protein shake'), 'pasta de amendoim': ('peanut butter', ''), 'azeite': ('olive oil', ''), 'manteiga': ('butter', ''),
 'banana': ('banana', 'bananas'), 'maçã': ('apple', 'apples'), 'mamão': ('papaya', ''), 'laranja': ('orange', 'oranges'), 'abacate': ('avocado', 'avocados'), 'suco de laranja': ('orange juice', 'juice'), 'vitamina de banana': ('banana smoothie', 'smoothie'), 'açaí na tigela': ('açaí bowl', 'acai,acai bowl'),
 'salada de folhas': ('green salad', 'salad,lettuce'), 'repolho': ('cabbage', ''), 'cebola': ('onion', ''), 'cenoura': ('carrot', 'carrots'), 'tomate': ('tomato', 'tomatoes'), 'brócolis': ('broccoli', ''), 'legumes cozidos': ('cooked vegetables', 'vegetables'),
 'biscoito recheado': ('sandwich cookie', 'cookie,cookies'), 'pizza': ('pizza', ''), 'hambúrguer': ('burger', 'hamburger,cheeseburger'), 'chocolate': ('chocolate', ''), 'barra de cereal': ('cereal bar', 'granola bar'), 'coxinha': ('coxinha', ''), 'misto quente': ('ham and cheese toastie', 'grilled cheese'), 'strogonoff de frango': ('chicken stroganoff', 'stroganoff'),
 'refrigerante': ('soda', 'coke,cola'), 'cerveja': ('beer', ''), 'vinho': ('wine', ''), 'chá': ('tea', ''), 'café': ('coffee', ''), 'café com leite': ('coffee with milk', 'latte'), 'café com açúcar': ('coffee with sugar', ''),
}
norm = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn')
out, seen = [], set()
for m in re.finditer(r'^\s+food\("([^"]+)", ([\d.]+), ([\d.]+), ([\d.]+), ([\d.]+),(.*?)\[(.*?)\]\)', src, re.M):
    name = m[1]
    if name not in EN or name in seen: continue
    seen.add(name)
    opt = lambda k: float(x[1]) if (x := re.search(k + r': ([\d.]+)', m[6])) else 0
    en, more = EN[name]
    n = lambda v: int(v) if float(v) == int(float(v)) else float(v)
    out.append([name, en, *(n(float(m[i])) for i in range(2, 6)), n(opt('portion')), n(opt('unit')), '|'.join(dict.fromkeys(norm(a) for a in re.findall(r'"([^"]+)"', m[7]))), '|'.join(dict.fromkeys(norm(a) for a in [en, *more.split(',')] if a))])
print(len(out), 'alimentos; fora do app:', sorted(set(EN) - seen))
open('lp-demo-alimentos.js', 'w').write('// gerado por tools/demo-alimentos.py. [nome, inglês, kcal, proteína, carboidrato, gordura (por 100 g), porção, unidade, formas de escrever em pt, em en]\nwindow.nevyAlimentos = [\n' + ',\n'.join(json.dumps(o, ensure_ascii=False, separators=(',', ':')) for o in out) + '\n];\n')
