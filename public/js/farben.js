const groups = {
    'Grundfarben': {
        text: 'Einfache Fragen, Text, Buttons und +0',
        accent: 'Schwere Fragen, Links, Fokus und Fortschritt',
        'difficulty-hero': 'Hero-Fragen und Fähigkeiten',
        success: 'Richtig, Erfolg und Punktegewinn',
        danger: 'Falsch, Fehler und Schließen bei Hover',
        'text-muted': 'Hinweise und Nebentexte',
        surface: 'Karten, Dialoge und helle Schrift',
        page: 'Seitenhintergrund und dezente Flächen',
        border: 'Rahmen, Trennlinien und Eingabefelder'
    },
    'Helle Flächen': {
        'difficulty-easy-surface': 'Hover bei einfachen Fragen',
        'difficulty-medium-surface': 'Hover bei schweren Fragen, Punktestand und Badges',
        'hero-surface': 'Heldenkarten und Hero-Hover',
        'answer-correct-bg': 'Richtige Antworten und Erfolgshinweise',
        'answer-incorrect-bg': 'Falsche Antworten und Fehlerhinweise'
    }
};
const root = document.querySelector('#palette');
const links = document.querySelector('.palette__links');
const tokens = getComputedStyle(document.documentElement);
function add(parent, tag, label = '', className = '') {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = label;
    parent.append(node);
    return node;
}
function section(name) {
    const block = add(root, 'section');
    block.id = 'gruppe-' + root.childElementCount;
    add(links, 'a', name).href = '#' + block.id;
    add(block, 'h2', name);
    return block;
}
function card(grid, title, paint, label) {
    const row = add(grid, 'div', '', 'palette__card');
    const chip = add(row, 'span', '', 'palette__chip');
    chip.style.backgroundColor = paint;
    const info = add(row, 'div');
    add(info, 'strong', title);
    add(info, 'code', tokens.getPropertyValue(label).trim() || paint);
    add(info, 'code', label);
    return chip;
}
for (const [heading, colors] of Object.entries(groups)) {
    const grid = add(section(heading), 'div', '', 'palette__grid');
    for (const [key, title] of Object.entries(colors)) {
        const name = '--color-' + key;
        card(grid, title, 'var(' + name + ')', name);
    }
}
const effects = add(section('Effekte'), 'div', '', 'palette__grid');
card(effects, 'Abdunklung hinter Dialogen', 'var(--color-backdrop)', '--color-backdrop');
for (const [key, title] of [['card', 'Karten und dezente Schatten'], ['modal', 'Dialoge und Karten bei Hover']]) {
    const name = '--shadow-' + key;
    const chip = card(effects, title, 'var(--color-surface)', name);
    chip.style.boxShadow = 'var(' + name + ')';
}
const hover = section('Hover');
for (const [title, base, active, ink] of [
    ['Standardbutton','text','link','on-primary'],
    ['Einfache Frage','surface','difficulty-easy-surface','text'],
    ['Schwere Frage','surface','difficulty-medium-surface','text'],
    ['Hero-Frage','surface','hero-surface','text']
]) {
    const pair = add(hover, 'div', '', 'palette__pair');
    for (const [label, color] of [[title,base],['Bei Hover',active]]) {
        const sample = add(pair, 'span', label);
        sample.style.backgroundColor = 'var(--color-' + color + ')';
        sample.style.color = 'var(--color-' + ink + ')';
    }
}
add(hover, 'p', 'Kategoriebild · Original und Sepia bei Hover');
const pair = add(hover, 'div', '', 'palette__pair');
for (const alt of ['Rom im Original','Rom mit Sepiafilter']) {
    const img = add(pair, 'img');
    img.src = 'images/website/kategorie/kategorie-rom.png';
    img.alt = alt;
}
