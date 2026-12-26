"""Draws the product pictures, one SVG per product, into src/assets."""

from pathlib import Path

FRAME = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">
<defs>
<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{wall}"/><stop offset="1" stop-color="{floor}"/></linearGradient>
<linearGradient id="side" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="{dark}"/><stop offset=".25" stop-color="{base}"/><stop offset=".7" stop-color="{base}"/><stop offset="1" stop-color="{dark}"/></linearGradient>
<linearGradient id="down" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{light}"/><stop offset=".5" stop-color="{base}"/><stop offset="1" stop-color="{dark}"/></linearGradient>
<radialGradient id="shadow"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
{defs}
</defs>
<path fill="url(#wall)" d="M0 0h800v600H0z"/>
<ellipse cx="400" cy="520" rx="{shadow}" ry="26" fill="url(#shadow)"/>
{drawing}
</svg>
"""

SCREEN = '<linearGradient id="screen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff8a5c"/><stop offset=".5" stop-color="#c2307f"/><stop offset="1" stop-color="#4a34c9"/></linearGradient>'


def lens(x, y, size=25):
    return f'<circle cx="{x}" cy="{y}" r="{size}" fill="#15181d" stroke="#fff" stroke-opacity=".28" stroke-width="3"/><circle cx="{x}" cy="{y}" r="{size * 0.45}" fill="#32446e"/><circle cx="{x - 5}" cy="{y - 6}" r="4" fill="#fff" fill-opacity=".7"/>'


def phone(camera):
    """The back of a phone, with its front next to it."""
    return f"""<g transform="rotate(-8 330 300)"><rect x="222" y="84" width="206" height="424" rx="38" fill="url(#side)"/>{camera}</g>
<g transform="rotate(6 480 310)"><rect x="378" y="92" width="210" height="428" rx="38" fill="#101216"/><rect x="387" y="101" width="192" height="410" rx="30" fill="url(#screen)"/><rect x="455" y="114" width="56" height="17" rx="8.5" fill="#101216"/>
<path d="M387 420q60-70 110-30t82-40v131q0 30-30 30H417q-30 0-30-30z" fill="#fff" fill-opacity=".18"/><text x="483" y="206" fill="#fff" font-family="Helvetica,Arial,sans-serif" font-size="54" text-anchor="middle">9:41</text></g>"""


PRO = phone('<rect x="232" y="94" width="186" height="120" rx="34" fill="#fff" fill-opacity=".13"/>' + lens(270, 128) + lens(270, 182) + lens(322, 155) + '<circle cx="388" cy="126" r="9" fill="#fff6d6"/><circle cx="388" cy="182" r="9" fill="#15181d"/>')
STANDARD = phone('<rect x="236" y="98" width="68" height="132" rx="34" fill="#fff" fill-opacity=".2"/>' + lens(270, 132) + lens(270, 196) + '<circle cx="328" cy="164" r="8" fill="#fff6d6"/>')
AIR = phone('<rect x="232" y="96" width="186" height="68" rx="34" fill="#fff" fill-opacity=".22"/>' + lens(268, 130) + '<circle cx="386" cy="130" r="8" fill="#fff6d6"/>')

MACBOOK = """<rect x="172" y="130" width="456" height="300" rx="20" fill="#101216"/><rect x="184" y="142" width="432" height="276" rx="10" fill="url(#screen)"/><path d="M184 350q120-110 220-40t212-70v168q0 10-10 10H194q-10 0-10-10z" fill="#fff" fill-opacity=".16"/><rect x="372" y="142" width="56" height="13" rx="5" fill="#101216"/>
<path d="M172 430h456l62 66H110z" fill="url(#down)"/><path d="M194 438h412l28 30H166z" fill="#101216" fill-opacity=".75"/><path d="M340 474h120l6 14H334z" fill="#000" fill-opacity=".12"/><path d="M110 496h580q0 18-22 18H132q-22 0-22-18z" fill="url(#side)"/>"""

IPAD = """<g transform="rotate(-5 400 300)"><rect x="232" y="76" width="316" height="436" rx="30" fill="url(#side)"/><rect x="238" y="82" width="304" height="424" rx="25" fill="#101216"/><rect x="256" y="100" width="268" height="388" rx="10" fill="url(#screen)"/><path d="M256 400q80-90 140-30t128-60v168q0 10-10 10H266q-10 0-10-10z" fill="#fff" fill-opacity=".18"/></g>
<g transform="rotate(14 600 320)"><rect x="586" y="126" width="24" height="330" rx="10" fill="#fdfdfd" stroke="#cfd3d8" stroke-width="2"/><path d="M586 452h24l-12 42z" fill="#e4e6ea"/></g>"""

CHARGER = """<path d="M400 372q-10 130 120 124t180 24" fill="none" stroke="#f4f5f7" stroke-width="16" stroke-linecap="round"/><path d="M400 372q-10 130 120 124t180 24" fill="none" stroke="#cfd3d8" stroke-width="2" stroke-linecap="round" transform="translate(0 8)"/>
<circle cx="400" cy="250" r="138" fill="url(#side)"/><circle cx="400" cy="250" r="124" fill="#fbfbfc"/><circle cx="400" cy="250" r="92" fill="none" stroke="#e3e5e9" stroke-width="3"/><path d="M414 206l-34 50h26l-12 42 38-54h-28z" fill="#c9cdd3"/>"""

AIRPODS = """<rect x="222" y="300" width="356" height="216" rx="84" fill="url(#down)"/><path d="M222 372q0-72 84-72h188q84 0 84 72z" fill="#000" fill-opacity=".1"/><path d="M236 292q-6-118 92-118h144q98 0 92 118z" fill="url(#side)"/><path d="M262 288q0-88 70-88h136q70 0 70 88z" fill="#000" fill-opacity=".32"/><circle cx="400" cy="440" r="8" fill="#63e6a4"/>
<g fill="#fff" stroke="#c9cfd8" stroke-width="3"><path d="M296 128q42-22 66 14 14 30-8 54l-14 14v118q0 16-17 16t-17-16V214q-36-10-38-42 0-30 28-44zM504 128q-42-22-66 14-14 30 8 54l14 14v118q0 16 17 16t17-16V214q36-10 38-42 0-30-28-44z"/></g><g fill="#3a3f47"><ellipse cx="346" cy="162" rx="11" ry="17"/><ellipse cx="454" cy="162" rx="11" ry="17"/></g>
<path d="M222 366h356" stroke="#000" stroke-opacity=".22" stroke-width="4"/>"""

WATCH = """<path d="M326 190l14-128q2-20 22-20h76q20 0 22 20l14 128zM326 392l14 116q2 20 22 20h76q20 0 22-20l14-116z" fill="url(#side)"/><g fill="#000" fill-opacity=".3"><circle cx="400" cy="450" r="6"/><circle cx="400" cy="474" r="6"/><circle cx="400" cy="498" r="6"/></g>
<rect x="294" y="164" width="212" height="250" rx="56" fill="#3a3f47"/><rect x="506" y="256" width="14" height="50" rx="6" fill="#6b727c"/><rect x="308" y="178" width="184" height="222" rx="44" fill="#0e1116"/>
<text x="400" y="252" fill="#fff" font-family="Helvetica,Arial,sans-serif" font-size="52" font-weight="bold" text-anchor="middle">08:30</text><g fill="none" stroke-width="11" stroke-linecap="round"><circle cx="400" cy="326" r="42" stroke="#fff" stroke-opacity=".15"/><path d="M400 284a42 42 0 1 1-40 30" stroke="#ff7a59"/></g><path d="M388 326l9 9 17-19" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>"""

# name: drawing, colors (base, dark, light), background (wall, floor), shadow width
PICTURES = {
    "iphone-18-pro": (PRO, ("#6a2433", "#481522", "#95485a"), ("#f6e8ea", "#e2c6cb"), 230),
    "macbook-air": (MACBOOK, ("#b4c6d6", "#8fa5b8", "#d3dfe9"), ("#eaf1f7", "#cddbe7"), 320),
    "iphone-17": (STANDARD, ("#a9b59a", "#8a977b", "#c6cfba"), ("#f0f4ea", "#d5dec8"), 230),
    "airpods": (AIRPODS, ("#eef0f3", "#c9cfd8", "#ffffff"), ("#e9e4f6", "#cfc5ea"), 220),
    "iphone-air": (AIR, ("#bcd3e6", "#9ab6cd", "#dbe8f3"), ("#edf5fb", "#cfe1ef"), 230),
    "watch": (WATCH, ("#e8743b", "#c95a25", "#f39a6b"), ("#eceef1", "#d2d7de"), 150),
    "ipad-air": (IPAD, ("#c4bddb", "#a199be", "#dfdaee"), ("#f3f1ed", "#dcd6cb"), 220),
    "charger": (CHARGER, ("#d5d8dd", "#b4b8bf", "#f0f1f3"), ("#fbf3d9", "#efdfae"), 200),
}

assets = Path(__file__).resolve().parent.parent / "src/assets"
for name, (drawing, (base, dark, light), (wall, floor), shadow) in PICTURES.items():
    (assets / f"{name}.svg").write_text(
        FRAME.format(drawing=drawing, base=base, dark=dark, light=light, wall=wall, floor=floor, shadow=shadow, defs=SCREEN)
    )
