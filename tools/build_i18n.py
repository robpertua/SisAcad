#!/usr/bin/env python3
"""Build translated pages from the English originals. Safe to re-run.

Add a language: add it to LANGS. Add a page: add its slug to every LANGS entry.
Run from the repo root: python3 tools/build_i18n.py
"""
import json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://www.sissyacademy.online"
SLUGS = ["privacy-policy", "disclaimer", "contact"]
NAMES = {"en": "English", "es": "Español", "de": "Deutsch"}
MAIL = '<a href="mailto:contact@sissyacademy.online">contact@sissyacademy.online</a>'

LANGS = {
 "es": {
  "ui": {
   "Skip to content": "Saltar al contenido",
   "Adults Only (18+)": "Solo para adultos (18+)",
   "Sissy Academy contains adult erotic fantasy, roleplay, and consensual training themes intended strictly for individuals aged 18 and older.":
     "Sissy Academy contiene fantasía erótica para adultos, juegos de rol y temas de entrenamiento consentido destinados exclusivamente a personas mayores de 18 años.",
   "I am 18+ — Enter Academy": "Tengo 18 años o más: entrar",
   ">Exit<": ">Salir<",
   ">Home<": ">Inicio<",
   ">60-Day Program<": ">Programa de 60 días<",
   ">Guides &amp; Rules<": ">Guías y reglas<",
   ">Quizzes &amp; Tools<": ">Cuestionarios y herramientas<",
   ">About<": ">Acerca de<",
   ">Contact<": ">Contacto<",
   ">Theme<": ">Tema<",
   ">All 60 Days<": ">Los 60 días<",
   ">Program Overview<": ">Resumen del programa<",
   ">Guides<": ">Guías<",
   ">Privacy Policy<": ">Política de privacidad<",
   ">Disclaimer<": ">Aviso legal<",
   "18+ Adult Consensual Fantasy &amp; Structured 60-Day Training.": "Fantasía consentida para adultos (18+) y entrenamiento estructurado de 60 días.",
  },
  "note": "Esta es una traducción. Si hay diferencias, prevalece la <a href=\"{en}\" hreflang=\"en\">versión en inglés</a>. Las demás páginas están en inglés.",
  "privacy-policy": ("Política de privacidad", "Cómo trata sissyacademy.online los datos: almacenamiento local, publicidad y acceso solo para mayores de 18 años.", """
<p><em>Última actualización: diciembre de 2026</em></p>
<p>Sissy Academy («nosotros», «la Academia») respeta la privacidad de quienes visitan <strong>sissyacademy.online</strong>. Esta política explica cómo se tratan los datos en nuestro sitio web.</p>
<h2>1. Almacenamiento local</h2>
<p>El progreso de los 60 días, la confirmación de edad, el tema, el idioma elegido y las notas del diario se guardan <strong>localmente en tu navegador</strong> (mediante <code>localStorage</code>). No recopilamos, transmitimos ni almacenamos tus notas privadas en ningún servidor externo.</p>
<h2>2. Datos habituales del servidor y de analítica</h2>
<p>Los registros habituales del alojamiento web (como la dirección IP anonimizada, el tipo de navegador y las páginas solicitadas) pueden tratarse para mantener la seguridad, el rendimiento y la disponibilidad del sitio. Nunca vendemos ni alquilamos datos personales.</p>
<h2>Publicidad</h2>
<p>Este sitio muestra anuncios de redes publicitarias de terceros, incluidos banners, ventanas «pop-under» y enlaces patrocinados. Se cargan después de que confirmes tu edad. Las redes pueden recibir tu dirección IP, los datos de tu navegador y las páginas que visitas, y pueden usar cookies o identificadores similares conforme a sus propias políticas de privacidad.</p>
<h2>3. Datos de contacto</h2>
<p>Si nos escribes por correo electrónico, tu dirección y tu mensaje se usan únicamente para responder a tu consulta.</p>
<h2>4. Solo para adultos (18+)</h2>
<p>Sissy Academy está destinada exclusivamente a personas mayores de 18 años. No recopilamos a sabiendas información de menores.</p>
<h2>5. Contacto</h2>
<p>Para consultas sobre privacidad, escribe a MAIL.</p>"""),
  "disclaimer": ("Aviso legal", "Contenido solo para mayores de 18 años, contexto de fantasía y juego de rol, y condiciones de consentimiento y seguridad.", """
<p><em>Última actualización: diciembre de 2026</em></p>
<p>Lee atentamente este aviso antes de usar <strong>sissyacademy.online</strong>.</p>
<h2>1. Contenido para adultos: solo mayores de 18 años</h2>
<p>Todo el contenido está destinado exclusivamente a mayores de 18 años. Al acceder a este sitio confirmas que tienes al menos 18 años y que la ley de tu jurisdicción te permite ver material para adultos.</p>
<h2>2. Contexto de fantasía y juego de rol</h2>
<p>Los programas, las lecciones y el lenguaje de Sissy Academy se han creado para la fantasía erótica, el juego de rol y la exploración consentida entre adultos. No constituyen asesoramiento médico, psicológico ni profesional.</p>
<h2>3. Responsabilidad personal</h2>
<p>Eres la única persona responsable de cómo interpretas y aplicas el material. La participación es voluntaria y corre por tu cuenta y riesgo.</p>
<h2>4. Consentimiento y seguridad</h2>
<p>Toda actividad en la vida real debe ser plenamente consentida, legal y segura. El lenguaje dominante que se usa aquí es parte del juego de rol y no está por encima del consentimiento real ni de la ley.</p>
<h2>5. Sin garantías y limitación de responsabilidad</h2>
<p>No garantizamos ningún resultado. En la máxima medida permitida por la ley, Sissy Academy no será responsable de los daños derivados del uso de este sitio web.</p>"""),
  "contact": ("Contacto", "Cómo contactar con Sissy Academy y qué incluir en tu mensaje.", """
<p>Las preguntas sobre el programa, una lección o el sitio web son bienvenidas.</p>
<h2>Correo electrónico</h2>
<p>MAIL</p>
<p>Indica la página o el número de día al que te refieres. Si algo no funciona, añade tu dispositivo y navegador. Las respuestas pueden tardar varios días.</p>"""),
 },
 "de": {
  "ui": {
   "Skip to content": "Zum Inhalt springen",
   "Adults Only (18+)": "Nur für Erwachsene (18+)",
   "Sissy Academy contains adult erotic fantasy, roleplay, and consensual training themes intended strictly for individuals aged 18 and older.":
     "Sissy Academy enthält erotische Fantasien, Rollenspiele und einvernehmliche Trainingsthemen für Erwachsene, ausschließlich für Personen ab 18 Jahren.",
   "I am 18+ — Enter Academy": "Ich bin mindestens 18 – eintreten",
   ">Exit<": ">Verlassen<",
   ">Home<": ">Startseite<",
   ">60-Day Program<": ">60-Tage-Programm<",
   ">Guides &amp; Rules<": ">Ratgeber &amp; Regeln<",
   ">Quizzes &amp; Tools<": ">Quiz &amp; Werkzeuge<",
   ">About<": ">Über uns<",
   ">Contact<": ">Kontakt<",
   ">Theme<": ">Design<",
   ">All 60 Days<": ">Alle 60 Tage<",
   ">Program Overview<": ">Programmübersicht<",
   ">Guides<": ">Ratgeber<",
   ">Privacy Policy<": ">Datenschutz<",
   ">Disclaimer<": ">Haftungsausschluss<",
   "18+ Adult Consensual Fantasy &amp; Structured 60-Day Training.": "Einvernehmliche Erwachsenenfantasie (18+) und strukturiertes 60-Tage-Training.",
  },
  "note": "Dies ist eine Übersetzung. Bei Abweichungen gilt die <a href=\"{en}\" hreflang=\"en\">englische Fassung</a>. Die übrigen Seiten sind auf Englisch.",
  "privacy-policy": ("Datenschutzerklärung", "Wie sissyacademy.online mit Daten umgeht: lokale Speicherung, Werbung und Zugang nur ab 18 Jahren.", """
<p><em>Zuletzt aktualisiert: Dezember 2026</em></p>
<p>Sissy Academy („wir“, „uns“, „die Academy“) respektiert die Privatsphäre der Besucher von <strong>sissyacademy.online</strong>. Diese Erklärung beschreibt, wie auf unserer Website mit Daten umgegangen wird.</p>
<h2>1. Lokale Speicherung</h2>
<p>Dein 60-Tage-Fortschritt, die Altersbestätigung, das gewählte Design, die Sprachwahl und deine Tagebuchnotizen werden <strong>lokal in deinem eigenen Browser</strong> gespeichert (über <code>localStorage</code>). Wir erfassen, übertragen oder speichern deine privaten Einträge auf keinem externen Server.</p>
<h2>2. Übliche Server- und Analysedaten</h2>
<p>Übliche Hosting-Protokolle (etwa anonymisierte IP-Adresse, Browsertyp und Seitenaufrufe) können verarbeitet werden, um Sicherheit, Leistung und Verfügbarkeit der Website zu gewährleisten. Wir verkaufen oder vermieten niemals personenbezogene Daten.</p>
<h2>Werbung</h2>
<p>Diese Website zeigt Werbung von Drittanbieter-Netzwerken, darunter Banner, Pop-under-Fenster und gesponserte Links. Sie wird erst geladen, nachdem du dein Alter bestätigt hast. Die Netzwerke können deine IP-Adresse, Browserdaten und besuchte Seiten erhalten und gemäß ihren eigenen Datenschutzrichtlinien Cookies oder ähnliche Kennungen setzen.</p>
<h2>3. Kontaktdaten</h2>
<p>Wenn du uns per E-Mail schreibst, werden deine Adresse und deine Nachricht ausschließlich zur Beantwortung deiner Anfrage verwendet.</p>
<h2>4. Nur für Erwachsene (18+)</h2>
<p>Sissy Academy richtet sich ausschließlich an Erwachsene ab 18 Jahren. Wir erheben nicht wissentlich Daten von Minderjährigen.</p>
<h2>5. Kontakt</h2>
<p>Bei Fragen zum Datenschutz schreibe an MAIL.</p>"""),
  "disclaimer": ("Haftungsausschluss", "Inhalte nur ab 18 Jahren, Kontext von Fantasie und Rollenspiel sowie Regeln zu Einvernehmen und Sicherheit.", """
<p><em>Zuletzt aktualisiert: Dezember 2026</em></p>
<p>Bitte lies diesen Haftungsausschluss sorgfältig, bevor du <strong>sissyacademy.online</strong> nutzt.</p>
<h2>1. Inhalte für Erwachsene: nur ab 18</h2>
<p>Alle Inhalte sind ausschließlich für Erwachsene ab 18 Jahren bestimmt. Mit dem Zugriff bestätigst du, dass du mindestens 18 Jahre alt bist und in deinem Land rechtlich befugt bist, Inhalte für Erwachsene anzusehen.</p>
<h2>2. Fantasie- und Rollenspielkontext</h2>
<p>Die Programme, Lektionen und die Sprache der Sissy Academy dienen der erotischen Fantasie, dem Rollenspiel und der einvernehmlichen Erkundung unter Erwachsenen. Sie sind keine medizinische, psychologische oder fachliche Beratung.</p>
<h2>3. Eigenverantwortung</h2>
<p>Du allein bist dafür verantwortlich, wie du die Inhalte verstehst und anwendest. Die Teilnahme ist freiwillig und erfolgt auf eigenes Risiko.</p>
<h2>4. Einvernehmen und Sicherheit</h2>
<p>Alle Aktivitäten im echten Leben müssen vollständig einvernehmlich, legal und sicher sein. Die dominante Sprache hier ist Teil des Rollenspiels und steht weder über echtem Einvernehmen noch über dem Gesetz.</p>
<h2>5. Keine Garantien und Haftungsbeschränkung</h2>
<p>Wir garantieren keine Ergebnisse. Soweit gesetzlich zulässig, haftet Sissy Academy nicht für Schäden, die aus der Nutzung dieser Website entstehen.</p>"""),
  "contact": ("Kontakt", "So erreichst du Sissy Academy und das gehört in deine Nachricht.", """
<p>Fragen zum Programm, zu einer Lektion oder zur Website sind willkommen.</p>
<h2>E-Mail</h2>
<p>MAIL</p>
<p>Nenne die Seite oder die Tagesnummer. Wenn etwas nicht funktioniert, gib auch Gerät und Browser an. Antworten können einige Tage dauern.</p>"""),
 },
}

def url(lang, slug):
    return f"/pages/{slug}" if lang == "en" else f"/{lang}/pages/{slug}"

def clean(html):
    return re.sub(r"[ \t]*<!-- i18n -->.*?<!-- /i18n -->\n?", "", html, flags=re.S)

def add_i18n(html, lang, slug):
    links = "".join(f'  <link rel="alternate" hreflang="{l}" href="{SITE}{url(l, slug)}" />\n' for l in ["en", *LANGS])
    links += f'  <link rel="alternate" hreflang="x-default" href="{SITE}{url("en", slug)}" />\n'
    head = f'  <!-- i18n -->\n{links}  <script src="/assets/i18n.js" defer></script>\n  <!-- /i18n -->\n'
    switch = "".join(f'<a href="{url(l, slug)}" hreflang="{l}" lang="{l}" data-lang="{l}">{NAMES[l]}</a>'
                     for l in ["en", *LANGS] if l != lang)
    html = html.replace("</head>", head + "</head>", 1)
    return re.sub(r"([ \t]*)(<button[^>]*toggleTheme)", lambda m: f"{m[1]}<!-- i18n -->{switch}<!-- /i18n -->\n{m[1]}{m[2]}", html, count=1)

def translate(source, lang, slug):
    t = LANGS[lang]; title, desc, body = t[slug]
    html = source.replace('<html lang="en">', f'<html lang="{lang}">')
    html = re.sub(r"<title>.*?</title>", f"<title>{title} | Sissy Academy</title>", html)
    for attr in ['name="description"', 'property="og:description"', 'name="twitter:description"', 'property="og:title"', 'name="twitter:title"']:
        value = desc if "description" in attr else f"{title} | Sissy Academy"
        html = re.sub(f'(<meta {attr} content=")[^"]*', lambda m: m[1] + value, html)
    for tag in ['<link rel="canonical" href="', '<meta property="og:url" content="']:
        html = html.replace(f'{tag}{SITE}{url("en", slug)}"', f'{tag}{SITE}{url(lang, slug)}"')
    html = re.sub(r'[ \t]*<script type="application/ld\+json">.*?</script>\n?', "", html, flags=re.S)
    ld = {"@context": "https://schema.org", "@type": "WebPage", "name": title, "url": SITE + url(lang, slug), "inLanguage": lang}
    html = html.replace("</head>", f'  <script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>\n</head>', 1)
    for en, tr in t["ui"].items():
        html = html.replace(en, tr)
    note = t["note"].format(en=url("en", slug))
    main = (f'<main id="main">\n<div class="container narrow article-wrap">\n  <article class="lesson-body">\n'
            f'<h1>{title}</h1>\n<p><em>{note}</em></p>{body.replace("MAIL", MAIL)}\n  </article>\n</div>\n  </main>')
    return re.sub(r'<main id="main">.*?</main>', lambda m: main, html, flags=re.S)

for slug in SLUGS:
    path = ROOT / "pages" / f"{slug}.html"
    english = clean(path.read_text(encoding="utf-8"))
    path.write_text(add_i18n(english, "en", slug), encoding="utf-8")
    for lang in LANGS:
        out = ROOT / lang / "pages" / f"{slug}.html"
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(add_i18n(translate(english, lang, slug), lang, slug), encoding="utf-8")

sitemap = ROOT / "sitemap.xml"
xml = clean(sitemap.read_text(encoding="utf-8"))
rows = "".join(f"  <url><loc>{SITE}{url(l, s)}</loc></url>\n" for l in LANGS for s in SLUGS)
sitemap.write_text(xml.replace("</urlset>", f"  <!-- i18n -->\n{rows}  <!-- /i18n -->\n</urlset>"), encoding="utf-8")
