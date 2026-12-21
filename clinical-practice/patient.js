(() => {
'use strict';
const portrait = `<svg aria-hidden="true" viewBox="0 0 800 720" width="800" height="720" xmlns="http://www.w3.org/2000/svg" class="vp-portrait" preserveAspectRatio="xMidYMid slice">
<defs>
 <linearGradient id="vp-wall" x2=".4" y2="1"><stop stop-color="#9ddbd4"/><stop offset=".7" stop-color="#d0eee0"/><stop offset="1" stop-color="#87bbbc"/></linearGradient>
 <linearGradient id="vp-window" x2=".32" y2="1"><stop stop-color="#9fdbed"/><stop offset=".7" stop-color="#fffedc"/><stop offset="1" stop-color="#d0e9bc"/></linearGradient>
 <linearGradient id="vp-skin" x1="0" x2=".8" y2="1"><stop stop-color="#ffdcad"/><stop offset=".5" stop-color="#ffc592"/><stop offset="1" stop-color="#e7926a"/></linearGradient>
 <radialGradient id="vp-cheek"><stop stop-color="#ef755e" stop-opacity=".6"/><stop offset="1" stop-color="#f99170" stop-opacity="0"/></radialGradient>
 <linearGradient id="vp-hair" x2=".4" y2="1"><stop stop-color="#7a8994"/><stop offset=".5" stop-color="#424e60"/><stop offset="1" stop-color="#2c354a"/></linearGradient>
 <linearGradient id="vp-shirt" x2=".88" y2=".8"><stop stop-color="#61c4bc"/><stop offset=".46" stop-color="#228d8a"/><stop offset="1" stop-color="#11636b"/></linearGradient>
 <linearGradient id="vp-light" x2="1" y2=".15"><stop stop-color="#ffffe7" stop-opacity=".33"/><stop offset=".9" stop-color="#fffbde" stop-opacity="0"/></linearGradient>
 <filter id="vp-soft"><feGaussianBlur stdDeviation="3.4"/></filter>
 <g id="vp-eye">
  <path d="M-32 2 Q-29 -21 -5 -22 Q23 -25 31 3 Q21 18 1 18 Q-24 18 -32 2" fill="#fffcf4"/>
  <g class="vp-pupil"><ellipse rx="16" ry="19" fill="#614139" cy="-1"/><ellipse cy="-3" rx="14.5" ry="16" fill="#292334"/><circle cx="-5" cy="-10" r="5" fill="white"/><circle cx="7" cy="6" r="2.3" fill="#ffddb5"/></g>
  <path d="M-34 1 C-31 -25 -8 -29 7 -25 Q29 -23 33 3 C21 -24 -18 -25 -34 1" fill="#493543"/>
 </g>
 <g id="vp-glass">
 <path d="M-66 -33 Q-64 -46 -43 -48 Q0 -53 43 -46 Q65 -42 64 -26 L57 13 Q53 42 23 45 L-17 45 Q-54 45 -59 14Z" stroke="#354154" stroke-width="8" fill="#e6ffff" fill-opacity=".09"/>
 <path d="M-61 -37 Q-40 -48 12 -46" stroke="#82919c" stroke-width="3" fill="none"/>
 <path d="M-56 -31 Q-57 -37 -28 -39 L-52 2Z" fill="white" opacity=".35"/>
 </g>
</defs>
<g id="vp-interior">
<rect width="800" height="720" fill="url(#vp-wall)"/>
<g filter="url(#vp-soft)">
 <path d="M-8 25H257V557H-8Z" fill="url(#vp-window)" stroke="#f9fff3" stroke-width="15"/>
 <path d="M-5 392 Q55 352 87 403 Q163 277 262 378V550H-5" fill="#a9dba5"/>
 <path d="M-10 463 Q69 395 180 451 L250 392V550H-10" fill="#7abda8"/>
 <path d="M80 25V540M231 12V553M-5 108H264 M-5 364H254" stroke="#fffcf2" stroke-width="17"/>
 <path d="M-10 -12H287V65H-10Z" fill="#62bbb2"/><path d="M-10 63H289" stroke="#248f89" stroke-width="9"/>
 <rect x="488" y="48" width="365" height="477" rx="12" fill="#9fc8c5" stroke="#eafff7" stroke-width="21"/>
 <rect x="501" y="49" width="360" height="91" fill="#39aa9c"/><path d="M691 65v59M662 94h58" stroke="#fffef8" stroke-width="21" />
 <rect x="500" y="144" width="327" height="22" fill="#78adaa"/><g transform="translate(503 166)"><rect width="17" height="80" rx="2" fill="#fffefa"/><rect width="3.57" height="80" fill="#cbdfdb"/><rect y="33.6" width="17" height="18.400000000000002" fill="#ffa578"/><rect x="4" y="60.8" width="11.05" height="3" fill="#63898c"/></g><g transform="translate(528 190)"><rect x="4" rx="3" width="20" height="15" fill="#62a1c9"/><rect y="12" width="28" height="44" rx="8" fill="#fff7e5"/><rect y="23.52" width="28" height="12.88" fill="#62a1c9"/><rect x="4" y="42.56" width="18.2" height="3" fill="#63898c"/></g><g transform="translate(562 178)"><rect width="31" height="68" rx="2" fill="#fffefa"/><rect width="6.51" height="68" fill="#cbdfdb"/><rect y="28.56" width="31" height="15.64" fill="#62a1c9"/><rect x="4" y="51.68" width="20.150000000000002" height="3" fill="#63898c"/></g><g transform="translate(598 175)"><rect x="4" rx="3" width="24" height="15" fill="#42aea0"/><rect y="12" width="32" height="59" rx="8" fill="#fff7e5"/><rect y="29.82" width="32" height="16.330000000000002" fill="#42aea0"/><rect x="4" y="53.96" width="20.8" height="3" fill="#63898c"/></g><g transform="translate(636 171)"><rect width="36" height="75" rx="2" fill="#fffefa"/><rect width="7.56" height="75" fill="#cbdfdb"/><rect y="31.5" width="36" height="17.25" fill="#42aea0"/><rect x="4" y="57" width="23.400000000000002" height="3" fill="#63898c"/></g><g transform="translate(681 177)"><rect x="4" rx="3" width="23" height="15" fill="#57b7ae"/><rect y="12" width="31" height="57" rx="8" fill="#fff7e5"/><rect y="28.98" width="31" height="15.870000000000001" fill="#57b7ae"/><rect x="4" y="52.44" width="20.150000000000002" height="3" fill="#63898c"/></g><g transform="translate(721 190)"><rect width="25" height="56" rx="2" fill="#fffefa"/><rect width="5.25" height="56" fill="#cbdfdb"/><rect y="23.52" width="25" height="12.88" fill="#62a1c9"/><rect x="4" y="42.56" width="16.25" height="3" fill="#63898c"/></g><g transform="translate(750 186)"><rect x="4" rx="3" width="15" height="15" fill="#ffa578"/><rect y="12" width="23" height="48" rx="8" fill="#fff7e5"/><rect y="25.2" width="23" height="13.8" fill="#ffa578"/><rect x="4" y="45.6" width="14.950000000000001" height="3" fill="#63898c"/></g><g transform="translate(779 168)"><rect width="32" height="78" rx="2" fill="#fffefa"/><rect width="6.72" height="78" fill="#cbdfdb"/><rect y="32.76" width="32" height="17.94" fill="#42aea0"/><rect x="4" y="59.28" width="20.8" height="3" fill="#63898c"/></g><g transform="translate(817 186)"><rect x="4" rx="3" width="20" height="15" fill="#649cbe"/><rect y="12" width="28" height="48" rx="8" fill="#fff7e5"/><rect y="25.2" width="28" height="13.8" fill="#649cbe"/><rect x="4" y="45.6" width="18.2" height="3" fill="#63898c"/></g><g transform="translate(848 189)"><rect x="4" rx="3" width="17" height="15" fill="#57b7ae"/><rect y="12" width="25" height="45" rx="8" fill="#fff7e5"/><rect y="23.939999999999998" width="25" height="13.110000000000001" fill="#57b7ae"/><rect x="4" y="43.32" width="16.25" height="3" fill="#63898c"/></g><rect x="490" y="246" width="330" height="14" fill="#f8fffb"/><rect x="500" y="260" width="327" height="22" fill="#78adaa"/><g transform="translate(503 303)"><rect width="20" height="59" rx="2" fill="#fffefa"/><rect width="4.2" height="59" fill="#cbdfdb"/><rect y="24.779999999999998" width="20" height="13.57" fill="#649cbe"/><rect x="4" y="44.84" width="13" height="3" fill="#63898c"/></g><g transform="translate(528 298)"><rect width="24" height="64" rx="2" fill="#fffefa"/><rect width="5.04" height="64" fill="#cbdfdb"/><rect y="26.88" width="24" height="14.72" fill="#57b7ae"/><rect x="4" y="48.64" width="15.600000000000001" height="3" fill="#63898c"/></g><g transform="translate(561 284)"><rect x="4" rx="3" width="19" height="15" fill="#57b7ae"/><rect y="12" width="27" height="66" rx="8" fill="#fff7e5"/><rect y="32.76" width="27" height="17.94" fill="#57b7ae"/><rect x="4" y="59.28" width="17.55" height="3" fill="#63898c"/></g><g transform="translate(594 291)"><rect width="28" height="71" rx="2" fill="#fffefa"/><rect width="5.88" height="71" fill="#cbdfdb"/><rect y="29.82" width="28" height="16.330000000000002" fill="#87bb6f"/><rect x="4" y="53.96" width="18.2" height="3" fill="#63898c"/></g><g transform="translate(629 296)"><rect width="22" height="66" rx="2" fill="#fffefa"/><rect width="4.62" height="66" fill="#cbdfdb"/><rect y="27.72" width="22" height="15.180000000000001" fill="#ffa578"/><rect x="4" y="50.160000000000004" width="14.3" height="3" fill="#63898c"/></g><g transform="translate(656 284)"><rect x="4" rx="3" width="26" height="15" fill="#42aea0"/><rect y="12" width="34" height="66" rx="8" fill="#fff7e5"/><rect y="32.76" width="34" height="17.94" fill="#42aea0"/><rect x="4" y="59.28" width="22.1" height="3" fill="#63898c"/></g><g transform="translate(693 313)"><rect x="4" rx="3" width="18" height="15" fill="#42aea0"/><rect y="12" width="26" height="37" rx="8" fill="#fff7e5"/><rect y="20.58" width="26" height="11.270000000000001" fill="#42aea0"/><rect x="4" y="37.24" width="16.900000000000002" height="3" fill="#63898c"/></g><g transform="translate(723 313)"><rect width="30" height="49" rx="2" fill="#fffefa"/><rect width="6.3" height="49" fill="#cbdfdb"/><rect y="20.58" width="30" height="11.270000000000001" fill="#e8b54e"/><rect x="4" y="37.24" width="19.5" height="3" fill="#63898c"/></g><g transform="translate(756 284)"><rect x="4" rx="3" width="28" height="15" fill="#87bb6f"/><rect y="12" width="36" height="66" rx="8" fill="#fff7e5"/><rect y="32.76" width="36" height="17.94" fill="#87bb6f"/><rect x="4" y="59.28" width="23.400000000000002" height="3" fill="#63898c"/></g><g transform="translate(801 308)"><rect width="33" height="54" rx="2" fill="#fffefa"/><rect width="6.93" height="54" fill="#cbdfdb"/><rect y="22.68" width="33" height="12.42" fill="#42aea0"/><rect x="4" y="41.04" width="21.45" height="3" fill="#63898c"/></g><g transform="translate(837 294)"><rect x="4" rx="3" width="9" height="15" fill="#649cbe"/><rect y="12" width="17" height="56" rx="8" fill="#fff7e5"/><rect y="28.56" width="17" height="15.64" fill="#649cbe"/><rect x="4" y="51.68" width="11.05" height="3" fill="#63898c"/></g><rect x="490" y="362" width="330" height="14" fill="#f8fffb"/><rect x="500" y="376" width="327" height="22" fill="#78adaa"/><g transform="translate(503 425)"><rect width="31" height="53" rx="2" fill="#fffefa"/><rect width="6.51" height="53" fill="#cbdfdb"/><rect y="22.259999999999998" width="31" height="12.190000000000001" fill="#87bb6f"/><rect x="4" y="40.28" width="20.150000000000002" height="3" fill="#63898c"/></g><g transform="translate(539 430)"><rect width="36" height="48" rx="2" fill="#fffefa"/><rect width="7.56" height="48" fill="#cbdfdb"/><rect y="20.16" width="36" height="11.040000000000001" fill="#e8b54e"/><rect x="4" y="36.480000000000004" width="23.400000000000002" height="3" fill="#63898c"/></g><g transform="translate(584 398)"><rect x="4" rx="3" width="22" height="15" fill="#42aea0"/><rect y="12" width="30" height="68" rx="8" fill="#fff7e5"/><rect y="33.6" width="30" height="18.400000000000002" fill="#42aea0"/><rect x="4" y="60.8" width="19.5" height="3" fill="#63898c"/></g><g transform="translate(618 412)"><rect width="37" height="66" rx="2" fill="#fffefa"/><rect width="7.77" height="66" fill="#cbdfdb"/><rect y="27.72" width="37" height="15.180000000000001" fill="#57b7ae"/><rect x="4" y="50.160000000000004" width="24.05" height="3" fill="#63898c"/></g><g transform="translate(659 412)"><rect x="4" rx="3" width="13" height="15" fill="#42aea0"/><rect y="12" width="21" height="54" rx="8" fill="#fff7e5"/><rect y="27.72" width="21" height="15.180000000000001" fill="#42aea0"/><rect x="4" y="50.160000000000004" width="13.65" height="3" fill="#63898c"/></g><g transform="translate(687 415)"><rect width="32" height="63" rx="2" fill="#fffefa"/><rect width="6.72" height="63" fill="#cbdfdb"/><rect y="26.459999999999997" width="32" height="14.49" fill="#42aea0"/><rect x="4" y="47.88" width="20.8" height="3" fill="#63898c"/></g><g transform="translate(728 407)"><rect width="20" height="71" rx="2" fill="#fffefa"/><rect width="4.2" height="71" fill="#cbdfdb"/><rect y="29.82" width="20" height="16.330000000000002" fill="#87bb6f"/><rect x="4" y="53.96" width="13" height="3" fill="#63898c"/></g><g transform="translate(757 395)"><rect x="4" rx="3" width="27" height="15" fill="#87bb6f"/><rect y="12" width="35" height="71" rx="8" fill="#fff7e5"/><rect y="34.86" width="35" height="19.09" fill="#87bb6f"/><rect x="4" y="63.08" width="22.75" height="3" fill="#63898c"/></g><g transform="translate(797 406)"><rect width="22" height="72" rx="2" fill="#fffefa"/><rect width="4.62" height="72" fill="#cbdfdb"/><rect y="30.24" width="22" height="16.560000000000002" fill="#87bb6f"/><rect x="4" y="54.72" width="14.3" height="3" fill="#63898c"/></g><g transform="translate(823 400)"><rect width="26" height="78" rx="2" fill="#fffefa"/><rect width="5.46" height="78" fill="#cbdfdb"/><rect y="32.76" width="26" height="17.94" fill="#e8b54e"/><rect x="4" y="59.28" width="16.900000000000002" height="3" fill="#63898c"/></g><g transform="translate(856 422)"><rect width="32" height="56" rx="2" fill="#fffefa"/><rect width="6.72" height="56" fill="#cbdfdb"/><rect y="23.52" width="32" height="12.88" fill="#62a1c9"/><rect x="4" y="42.56" width="20.8" height="3" fill="#63898c"/></g><rect x="490" y="478" width="330" height="14" fill="#f8fffb"/>
 <rect x="478" y="485" width="345" height="130" fill="#75bdbc"/><rect x="477" y="479" width="353" height="22" fill="#fcfff4"/>
 <rect y="533" width="800" height="190" fill="#abd3ca"/>
 <path d="M105 507 Q94 439 72 414 M108 486 Q132 431 171 419M109 499 L108 389" stroke="#428962" stroke-width="7" fill="none"/>
 <path d="M108 458Q57 415 4 425Q29 490 108 458 M114 473Q159 408 204 454Q172 489 114 473 M102 415Q47 427 30 347Q80 341 102 415" fill="#319a77"/>
 <path d="M110 428Q80 395 115 316Q166 352 110 428 M123 453Q133 377 193 373Q198 427 123 453" fill="#62bb72"/>
 <path d="M44 484H167L151 567H66Z" fill="#ffbe89"/><rect x="37" y="478" width="137" height="22" rx="9" fill="#ffdcab"/>
 <rect x="-25" y="562" width="852" height="25" fill="#fafff0"/>
</g>
<rect width="800" height="720" fill="url(#vp-light)"/>
</g>
<use href="#vp-interior" transform="translate(1600 0) scale(-1 1)"/>
<use href="#vp-interior" transform="scale(-1 1)"/>
<g class="vp-figure">
 <path d="M88 737L131 565Q146 505 228 484L341 447H464L575 482Q654 504 670 571L717 740" fill="url(#vp-shirt)"/>
 <path d="M114 627L134 560Q148 507 225 486L317 457L297 475L212 503Q147 524 114 627" fill="#9ae2c8"/>
 <path d="M228 549Q255 602 241 732H176Q228 659 210 589L226 625Z M581 552L578 646L620 590L597 727H555Z" fill="#14626b" opacity=".58"/>
 <path d="M301 473L334 438L338 374H463L470 439L500 475L403 569Z" fill="url(#vp-skin)"/>
 <path d="M334 429L337 388H463L467 453 Q406 502 339 451Z" fill="#c57459"/>
 <path d="M300 477L402 569L498 471L512 548L461 532L412 602L396 602L335 535L281 555Z" fill="#114e5f" opacity=".6"/>
 <path d="M331 418Q348 486 398 541L345 521L289 539L274 472L306 431Z" fill="#55bdb1"/>
 <path d="M331 418Q316 478 345 521L398 541Q344 477 331 418" fill="#237f80"/>
 <path d="M469 418Q452 486 402 541L455 521L511 539L526 472L494 431Z" fill="#44aaa3"/>
 <path d="M469 418Q482 478 455 521L402 541Q456 477 469 418" fill="#196c71"/>
 <path d="M290 534L346 516L389 535M413 535L455 516L510 534" stroke="#b4e5d4" fill="none" stroke-width="2" opacity=".68"/>
 <path d="M386 548L414 548V688H386Z" fill="#277e80" stroke="#12646a" stroke-width="2"/>
 <g fill="#ebf6e2"><circle cx="400" cy="580" r="6"/><circle cx="400" cy="641" r="6"/></g>
 <g class="vp-head">
 <path d="M260 320Q222 261 244 157Q262 64 396 73Q565 62 560 241L535 326Z" fill="url(#vp-hair)"/>
 <path d="M271 276C213 241 209 309 241 345Q259 366 283 347 M529 276C587 241 591 309 559 345Q541 366 517 347" fill="#ef9e78"/>
 <path d="M250 319Q226 275 265 298M550 319Q574 275 535 298" fill="none" stroke="#c96d56" stroke-width="8" stroke-linecap="round"/>
 <path d="M255 207Q257 112 390 114Q526 111 544 210L536 319C535 386 479 452 409 457H391C318 453 266 393 264 319Z" fill="url(#vp-skin)"/>
 <path d="M278 353Q319 440 395 440Q492 440 532 347Q511 444 413 457Q309 461 278 353" fill="#d47e5c" opacity=".55"/>
 <path d="M265 297L246 268L239 176L264 149L271 239L278 282L275 302ZM532 295L552 273L561 199L539 164L523 199L525 245L521 291Z" fill="#899399"/>
 <path d="M259 200Q287 162 288 145Q334 207 461 165Q518 147 533 214L554 175Q538 85 428 118Z" fill="#d98157" opacity=".48"/>
 <path d="M249 241Q214 158 265 122Q250 104 258 81Q301 98 332 78Q421 19 480 87Q533 76 563 149Q575 181 545 237Q544 182 479 134Q405 193 295 155Q261 176 249 241Z" fill="url(#vp-hair)"/>
 <path d="M252 155Q262 126 308 131Q427 152 469 93Q437 178 305 151Q271 147 252 155 M478 93Q532 98 554 166Q530 123 478 93" fill="#26344b" opacity=".54"/>
 <path d="M265 98Q303 125 371 84Q405 63 441 72Q412 69 362 106Q298 135 265 98 M254 144Q222 184 249 224Q242 172 277 151 M505 101Q567 131 554 194Q554 151 505 101" fill="#a4b1b5"/>
 <path d="M293 131Q358 150 419 101 M332 142Q417 151 455 100 M498 121Q526 141 541 172 M265 170L253 213 M532 226L530 274" stroke="#adbbc0" opacity=".5" stroke-width="4" stroke-linecap="round" fill="none"/>
 <ellipse cx="308" cy="328" rx="56" ry="33" fill="url(#vp-cheek)"/><ellipse cx="492" cy="328" rx="56" ry="33" fill="url(#vp-cheek)"/>
 <path d="M369 198 Q403 189 431 198M378 208 Q405 201 425 208" stroke="#c77c55" opacity=".4" fill="none" stroke-width="2.5" stroke-linecap="round"/>
 <g class="vp-brow" fill="#424354">
 <path d="M287 243Q302 217 343 218Q362 218 370 207Q384 230 347 232Q317 229 287 243"/>
 <path d="M513 242Q498 216 457 217Q438 217 430 206Q416 229 453 231Q483 228 513 242"/>
 </g>
 <g transform="translate(331 280)"><use href="#vp-eye" class="vp-blink"/></g>
 <g transform="translate(469 280)"><use href="#vp-eye" class="vp-blink"/></g>
 <path d="M312 311 Q332 321 350 310 M450 310 Q468 321 488 311" fill="none" stroke="#b56450" opacity=".65" stroke-width="3" stroke-linecap="round"/>
 <path d="M396 286C398 312 365 332 394 340Q412 344 421 330" fill="#ed9469" stroke="#bd6545" stroke-width="3.4" stroke-linecap="round"/>
 <ellipse cx="394" cy="326" rx="9" ry="5" fill="#ffdfac"/>
 <g transform="translate(400 282) scale(.9 .92)"><use href="#vp-glass" x="-79"/><use href="#vp-glass" x="79"/>
 <path d="M-15 -9 Q0 -20 15 -9 M-143 -25L-166 -28M143 -25L166 -28" stroke="#354154" stroke-width="9" fill="none"/></g>
 <path d="M335 363Q327 373 333 381M465 363Q473 373 467 381M383 405Q400 410 416 405" fill="none" stroke="#cb7754" opacity=".55" stroke-width="3" stroke-linecap="round"/>
 <g class="vp-mouth">
 <path d="M358 372Q398 361 442 372Q404 405 358 372" fill="#782f36" stroke="#813e38" stroke-width="4" stroke-linejoin="round"/>
 <path d="M365 372Q397 365 436 372Q403 380 365 372" fill="#fff5de"/>
 <path d="M383 382Q405 375 417 383Q400 390 383 382" fill="#e78278"/>
 </g>
 <path class="vp-rest" d="M364 375Q400 382 436 373" fill="none" stroke="#874236" stroke-width="5" stroke-linecap="round"/>
 <path class="vp-smile" d="M361 371Q400 400 439 371" fill="none" stroke="#874236" stroke-width="5" stroke-linecap="round"/>
 </g>
</g>
<g class="vp-pack">
 <g transform="rotate(10 560 600)">
 <rect x="473" y="519" width="170" height="222" rx="13" fill="#13414d" opacity=".23"/>
 <rect x="470" y="511" width="170" height="222" rx="11" fill="#fffdf2"/>
 <path d="M471 537H639" stroke="#b9ded3" stroke-width="5"/>
 <path d="M489 524H620" stroke="#e0e9db" stroke-linecap="round" stroke-width="4"/>
 <rect x="488" y="557" width="43" height="43" rx="12" fill="#2aa398"/>
 <path d="M510 565V592M496 578H523" stroke="#fff" stroke-width="8"/>
 <path d="M546 568H617M546 586H599M493 624H614M493 641H592" stroke="#a6c8c5" stroke-width="7" stroke-linecap="round"/>
 </g>
 <path d="M593 732Q562 683 574 656L586 601Q592 578 610 585Q628 593 616 624L647 603Q669 590 679 609Q687 624 672 635Q702 639 693 664Q716 678 697 701L687 736" fill="url(#vp-skin)"/>
 <path d="M666 637L635 651M690 666L655 679M615 624L603 652" stroke="#d9855d" stroke-width="5" stroke-linecap="round"/>
</g>
</svg>`;
const paths = {
 play:'M6 3l14 9-14 9Z',pause:'M8 5v14M16 5v14',
 reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
 replay:'M3 4v6h6M3 10a9 9 0 1 1 1 7M10 8l6 4-6 4Z',
 shop:'M4 10v11h16V10M4 3h16l2 6a3.3 3.3 0 0 1-6.6 0 3.4 3.4 0 0 1-6.8 0A3.3 3.3 0 0 1 2 9ZM10 21v-6h4v6',
 chat:'M21 14a4 4 0 0 1-4 4h-6l-6 4v-4a4 4 0 0 1-3-4V7a4 4 0 0 1 4-4h11a4 4 0 0 1 4 4ZM7 9v3m4-5v7m4-5v3',
 key:'M2 6h20v13H2ZM5 10h.1M9 10h.1M13 10h.1M17 10h.1M7 14.5h10',
 mic:'M8 5.5a4 4 0 0 1 8 0v6a4 4 0 0 1-8 0ZM4 11a8 8 0 0 0 16 0M12 19v3M9 22h6',
 shield:'M12 2c3 2 6 3 9 3 0 10-2 13-9 17C5 18 3 15 3 5c3 0 6-1 9-3ZM8 12l3 3 5-6',
 hint:'M9 18v-1c0-3-4-3-4-8a7 7 0 1 1 14 0c0 5-4 5-4 8v1ZM10 22h4',
 stop:'M6 6h12v12H6Z',send:'M3 4l19 8-19 8 3-8ZM6 12h15', x:'M6 6l12 12M18 6 6 18',
};
function icon(key){
 const solid=['stop','play'].includes(key);
 return '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" fill="'+(solid?'currentColor':'none')+'" stroke-width="'+(key==='pause'?4:1.8)+'"><path d="'+paths[key]+'"/></svg>';
}
function bars(sizes){
 return '<span class="vp-bars" aria-hidden="true">'+sizes.map(n=>'<i style="--b:'+n+'px"></i>').join('')+'</span>';
}
const wave=bars([11,20,32,17,42,26,13,29,21,10,17,8,5]);
window.McsPatient = function(main,headingBlock,cleanup){
 const en=document.documentElement.lang.startsWith('en');
 const t=(th,eng)=>en?eng:th;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const phrases={
  start:t('ถ้าผมลืมกินยามื้อเช้า มื้อเย็นต้องกินเพิ่มไหมครับ','If I miss my morning dose, should I take more this evening?'),
  more:t('แล้วผมต้องบอกข้อมูลอะไรให้เภสัชกรทราบบ้างครับ','What information do you need from me?'),
  label:t('ถ้าผมเอาซองยาให้ดู จะช่วยได้ไหมครับ','Would it help if I showed you the medicine packet?'),
  end:t('นี่ครับ ซองยาของผม ขอบคุณที่ช่วยตรวจสอบให้ครับ','Here’s the packet. Thank you for checking.'),
 };
 const demoText=t('ขอทราบชื่อยาที่คุณลุงใช้อยู่ได้ไหมครับ','Could you tell me the name of your medicine?');
 const demo2=t('ได้ครับ ขอผมดูฉลากบนซองยาหน่อยนะครับ','Yes, may I check the label on the packet?');
 const example=t('ดูตัวอย่าง','Watch demo');
 const restart=t('เริ่มใหม่','Reset');
 const ask=t('กดไมค์เพื่อพูดตอบ','Tap the mic to reply');
 const ready=t('บันทึกได้สูงสุด 30 วินาที','Record up to 30 seconds');
 const title=t('ฝึกตอบด้วยเสียง','Speaking practice');
 const micOK=!!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
 const label=t('เล่นคำถามซ้ำ','Replay the question');
 const btn=(id,cls,txt,attrs='')=>'<button type="button" class="vp-'+cls+'" data-vp="'+id+'" '+attrs+'>'+txt+'</button>';
 main.innerHTML=`<div class="vp-wrap" data-mode="voice">
   <div class="vp-intro">${headingBlock(title,t('สวมบทเภสัชกร ฝึกพูดคุยกับผู้ป่วยเสมือนจริงที่หน้าเคาน์เตอร์ยา','Play the pharmacist and talk to a virtual patient at the pharmacy counter.'))}
    ${btn('demo','demo',icon('play')+example)}
   </div>
   <section class="vp-stage" aria-label="${t('บทสนทนาจำลอง','Scripted conversation')}">
    <div class="vp-scene">
     ${portrait}
     <div class="vp-spot">${icon('shop')}${t('ร้านยาชุมชน','Community pharmacy')}</div>
     ${btn('motion','move',icon('pause'))}
     <div class="vp-who">${bars([9,19,26,14,8])}<div><div class="vp-name">${t('คุณสมชาย','Somchai')}</div><small class="vp-status" aria-live="off"></small></div></div>
    </div>
    <div class="vp-pane">
     <div class="vp-top"><span class="vp-pill">${icon('chat')}${t('บทสนทนาจำลอง','Scripted dialogue')}</span>${btn('reset','reset',icon('reset')+restart)}</div>
     <div class="vp-student" translate="no" hidden></div>
     <div class="vp-bubble">
      <div class="vp-label"><span class="vp-tiny">${t('คุณสมชายถามว่า','Somchai asks')}</span>${btn('replay','replay',icon('replay'),'aria-label="'+label+'" title="'+label+'"')}</div>
      <p class="vp-quote" aria-live="polite"></p>
     </div>
     <div class="vp-answer">
      <strong class="vp-call"></strong>
      <div class="vp-controls">${wave}
       ${btn('record','mic',icon('mic'),'data-do="record" aria-label="'+ask+'"')}
       ${btn('stop','mic vp-stop',icon('stop'),'data-do="stop" aria-label="'+t('หยุดบันทึก','Stop recording')+'" disabled hidden')}
       ${wave}
      </div>
      <form class="vp-field" hidden>
       <textarea rows="2" maxlength="280" aria-label="${t('พิมพ์คำตอบ','Type your reply')}" placeholder="${t('พิมพ์สิ่งที่คุณจะพูดกับผู้ป่วย…','Type what you would say…')}"></textarea>
       <button type="submit" class="vp-next" disabled>${icon('send')}${t('ตอบผู้ป่วย','Reply')}</button>
      </form>
      <div id="audioSlot"></div>
      <div class="vp-copy" id="voiceState" role="status"></div>
      ${btn('next','next',t('ไปต่อในบทสนทนา','Continue dialogue'),'hidden')}
      <div class="vp-reply">
       ${btn('switch','switch','')}
       ${btn('hint','help',icon('hint')+t('ดูคำใบ้','Hint'),'aria-expanded="false"')}
      </div>
      <div class="vp-tip" hidden></div>
     </div>
    </div>
   </section>
   <div class="vp-privacy">${icon('shield')}${t('เสียงของคุณอยู่บนอุปกรณ์นี้เท่านั้น · เดโมใช้บทพูดที่เตรียมไว้ ยังไม่เชื่อมต่อ AI','Your recording stays on this device. This demo uses scripted replies without live AI.')}</div>
  </div>`;
 const root=main.querySelector('.vp-wrap'), $=s=>root.querySelector(s), b=id=>$('[data-vp="'+id+'"]');
 const field=$('textarea'),form=$('form'),state=$('#voiceState'),student=$('.vp-student'),note=$('.vp-call'),scene=$('.vp-scene');
 let g=window.gsap;
 if(!g){
   let lib=document.getElementById('vp-gsap');
   if(!lib){
     lib=document.createElement('script');
     lib.id='vp-gsap';
     lib.src='./gsap.min.js?v=3.13.0';
     document.head.append(lib);
   }
   lib.addEventListener('load',()=>{if(root.isConnected){g=window.gsap;animate()}},{once:true});
   lib.addEventListener('error',()=>{b('motion').hidden=true;lib.remove()},{once:true});
 }
 let context,gesture,paused=reduced.matches,turn='start',mode='voice',demo=false,readTimer,timers=[],speaking=false;
 const wait=(fn,time)=>timers.push(setTimeout(()=>{if(root.isConnected)fn()},time));
 function size(){
   // Fit the portrait to the stage while keeping the face visible.
   const r=scene.clientWidth/Math.max(1,scene.clientHeight);
   const w=Math.min(2396,Math.max(800,698*r));
   $('.vp-portrait').setAttribute('viewBox',((800-w)/2)+' 0 '+w+' 720');
   $('.vp-portrait').setAttribute('preserveAspectRatio',r>1.8?'xMidYMin slice':'xMidYMid slice');
 }
 const resize=new ResizeObserver(size);resize.observe(scene);size();
 function status(){
  root.dataset.talk=speaking?'yes':'no';
  $('.vp-status').textContent=speaking?t('กำลังพูด','Speaking'):turn==='end'?t('จบบทสนทนา','Finished'):mode==='recording'?t('กำลังฟังคุณ','Listening'):t('รอคำตอบของคุณ','Waiting for your reply');
 }
 function animate(){
  context?.revert();gesture=null;
  b('motion').innerHTML=icon(paused?'play':'pause');
  const desc=paused?t('เปิดการเคลื่อนไหว','Play motion'):t('หยุดการเคลื่อนไหว','Pause motion');
  b('motion').title=desc;b('motion').setAttribute('aria-label',desc);
  if(paused||!g||document.hidden)return;
  context=g.context(()=>{
    g.to('.vp-figure',{y:-4,repeat:-1,yoyo:true,ease:'sine.inOut',duration:2.3});
    g.to('.vp-head',{rotation:1.7,svgOrigin:'400 435',repeat:-1,yoyo:true,ease:'sine.inOut',duration:3.4});
    g.timeline({repeat:-1,repeatDelay:3.65,delay:2.3}).to('.vp-blink',{transformOrigin:'50% 50%',scaleY:.07,duration:.1,repeat:1,yoyo:true,ease:'sine.inOut'});
    g.to('.vp-pack',{y:turn==='end'?-58:-5,x:turn==='end'?-20:0,rotation:-3,svgOrigin:'550 745',duration:turn==='end'?.85:3,repeat:turn==='end'?0:-1,yoyo:true,ease:'sine.inOut'});
    g.set('.vp-mouth',{transformOrigin:'50% 50%',scaleY:.21});
    if(speaking){
      gesture=g.timeline({repeat:-1}).to('.vp-mouth',{scaleY:1.22,scaleX:.86,duration:.12}).to('.vp-mouth',{scaleY:.25,scaleX:1,duration:.16}).to('.vp-mouth',{scaleY:1.65,scaleX:.68,duration:.1}).to('.vp-mouth',{scaleY:.36,scaleX:.93,duration:.2});
      g.to('.vp-brow',{y:-6,duration:.66,yoyo:true,repeat:-1,ease:'sine.inOut'});
    }
    const bars=speaking?'.vp-who i':'.vp-controls i';
    g.to(bars,{scaleY:i=>.25+(i%4)*.1,duration:mode==='recording'||speaking?.29:.95,stagger:{each:.045,repeat:-1,yoyo:true},ease:'sine.inOut'});
  },root);
 }
 function stopSpeech(){
  clearTimeout(readTimer);speaking=false;status();animate();
 }
 function say(key){
  turn=key;root.dataset.end=key==='end'?'yes':'no';
  $('.vp-tiny').textContent=key==='start'?t('คุณสมชายถามว่า','Somchai asks'):t('คุณสมชาย','Somchai');
  $('.vp-quote').textContent=phrases[key];
  if(!en&&key==='start')$('.vp-quote').innerHTML='ถ้าผมลืมกินยามื้อเช้า<br>มื้อเย็นต้องกินเพิ่มไหมครับ';
  $('.vp-tip').hidden=true;b('hint').setAttribute('aria-expanded','false');
  clearTimeout(readTimer);speaking=true;status();animate();
  if(!paused&&g)g.fromTo($('.vp-bubble'),{opacity:.55,y:6},{opacity:1,y:0,duration:.35,overwrite:true});
  readTimer=setTimeout(stopSpeech,key==='start'?4600:3200);
 }
 function setMode(next,feedback=''){
  mode=next;root.dataset.mode=mode;
  const auto=mode==='auto',done=mode==='done',review=mode==='review',recording=mode==='recording',text=mode==='text';
  note.textContent=auto?t('ตัวอย่างการสนทนา','Sample dialogue'):done?t('จบบทสนทนา','Dialogue complete'):review?t('ฟังคำตอบของคุณ','Listen to your reply'):recording?t('กดหยุดเมื่อพูดจบ','Tap stop when finished'):text?t('คุณจะตอบว่าอย่างไร','How would you respond?'):ask;
  $('.vp-controls').hidden=text||auto||done||review;
  b('record').hidden=recording;b('stop').hidden=!recording;
  form.hidden=!text;
  $('.vp-reply').hidden=auto||done||recording;
  b('next').hidden=!review&&!done;
  b('next').textContent=done?t('ฝึกอีกครั้ง','Practice again'):t('ไปต่อในบทสนทนา','Continue dialogue');
  b('switch').hidden=text&&!micOK;
  b('switch').innerHTML=review?icon('mic')+t('อัดใหม่','Record again'):text?icon('mic')+t('พูดตอบ','Speak'):icon('key')+t('พิมพ์ตอบ','Type a reply');
  b('demo').disabled=recording;b('replay').disabled=recording||auto;
  b('demo').innerHTML=demo?icon('x')+t('หยุดตัวอย่าง','Stop demo'):icon('play')+example;
  if(!recording)state.textContent=feedback||(auto?t('กำลังเล่นตามบทตัวอย่าง','Playing a scripted example'):done?t('ทบทวนว่าคุณได้ถามข้อมูลอะไรบ้างก่อนให้คำแนะนำ','Reflect on what you asked before offering advice.'):review?t('เล่นซ้ำได้ที่นี่ ระบบไม่วิเคราะห์เสียงของคุณ','Replay your recording here. Audio is not analysed.'):text?t('ลองถามผู้ป่วยด้วยคำพูดของคุณเอง','Ask in your own words.'):ready);
  if(done||auto||recording)$('.vp-tip').hidden=true;
  status();
 }
 function blank(){
  cleanup();timers.forEach(clearTimeout);timers=[];demo=false;field.value='';form.querySelector('button').disabled=true;
  $('#audioSlot').replaceChildren();student.hidden=true;student.textContent='';
  b('record').disabled=false;b('stop').disabled=true;
 }
 function reset(){
  blank();
  setMode(micOK?'voice':'text',micOK?'':t('อุปกรณ์นี้ใช้ไมค์ไม่ได้ ลองพิมพ์คำตอบแทน','Microphone unavailable. Type your reply instead.'));
  say('start');
 }
 function answer(value){
  const typed=!!value;
  let key=turn==='start'?'more':turn==='more'?'label':'end';
  if(typed && /ซอง|ฉลาก|ขอดูยา|packet|label|packaging/i.test(value))key='end';
  else if(typed && turn==='start' && /ชื่อยา|ยาอะไร|ยาตัว|ยาไหน|medicine|medication|which drug/i.test(value))key='label';
  blank();student.hidden=false;
  student.textContent=value||t('คุณตอบด้วยเสียงแล้ว','You replied by voice');
  setMode(key==='end'?'done':typed?'text':'voice');
  say(key);
  if(!demo)(key==='end'?b('next'):typed?field:b('record')).focus({preventScroll:true});
 }
 b('demo').onclick=()=>{
  if(demo)return reset();
  blank();demo=true;setMode('auto');say('start');
  const sample=text=>{student.hidden=false;student.textContent=text;note.textContent=t('ตัวอย่างคำตอบของนักศึกษา','Example student reply')};
  wait(()=>sample(demoText),4750);
  wait(()=>{say('label');setMode('auto')},7850);
  wait(()=>sample(demo2),11400);
  wait(()=>{demo=false;setMode('done');say('end')},14300);
 };
 b('motion').onclick=()=>{paused=!paused;animate()};
 b('reset').onclick=reset;b('next').onclick=()=>mode==='done'?reset():answer('');
 b('replay').onclick=()=>say(turn);
 b('hint').onclick=()=>{
  const tip=$('.vp-tip');
  tip.textContent=turn==='label'?t('ลองขอดูข้อมูลบนซองยาด้วยถ้อยคำที่สุภาพ','Try asking politely to see the packet.'):t('ลองถามชื่อยาหรือขอดูฉลาก ก่อนตอบคำถามของผู้ป่วย','Try asking for the medicine name or label first.');
  tip.hidden=!tip.hidden;b('hint').setAttribute('aria-expanded',String(!tip.hidden));
 };
 b('switch').onclick=()=>{
  if(mode==='review'){cleanup();$('#audioSlot').replaceChildren()}
  setMode(mode==='voice'?'text':'voice');
  if(mode==='text')field.focus();else b('record').focus();
 };
 field.oninput=()=>{form.querySelector('button').disabled=!field.value.trim()};
 field.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();if(field.value.trim())form.requestSubmit()}};
 form.onsubmit=e=>{e.preventDefault();if(mode==='text'&&field.value.trim())answer(field.value.trim())};
 const watch=new MutationObserver(()=>{
  if(!root.isConnected)return;
  b('switch').disabled=b('record').disabled;
  if(!b('stop').disabled&&mode!=='recording'){
   setMode('recording');stopSpeech();b('stop').focus({preventScroll:true});
  }else if(!b('record').disabled&&$('#audioSlot audio')&&mode!=='review'){
   setMode('review');$('#audioSlot audio').focus({preventScroll:true});
  }
 });
 watch.observe(b('stop'),{attributes:true,attributeFilter:['disabled']});
 watch.observe(b('record'),{attributes:true,attributeFilter:['disabled']});
 watch.observe($('#audioSlot'),{childList:true});
 const motionChange=()=>{paused=reduced.matches;animate()};
 document.addEventListener('visibilitychange',animate);reduced.addEventListener('change',motionChange);
 const life=new MutationObserver(()=>{
  if(root.isConnected)return;
  timers.forEach(clearTimeout);clearTimeout(readTimer);context?.revert();
  document.removeEventListener('visibilitychange',animate);reduced.removeEventListener('change',motionChange);
  watch.disconnect();resize.disconnect();life.disconnect();
 });
 life.observe(main,{childList:true});
 reset();
};
})();
