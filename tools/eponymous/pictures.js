// Simple anatomy drawings with one arrow. Each picture has a base, drawn once, and marks: what to highlight and where the arrow goes.
// Labels never name the eponym, since the picture is part of the question.
// Colors: tan organ, green bile, red artery, blue vein, yellow nerve. The thing asked about is dark red.
const C = { skin: '#f1e3d3', organ: '#e9cdb9', dark: '#d9b39b', edge: '#7c6250', liver: '#d3a08c', bile: '#a9c496', bileEdge: '#55753f', red: '#c2584b', blue: '#5f86ad', nerve: '#d9ab2e', bone: '#f7f1e1', muscle: '#dda592', fat: '#f6e7b8', hit: '#8f1d14' };

const p = (d, fill = 'none', stroke = C.edge, w = 1.5, more = '') => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" ${more}/>`;
const t = (x, y, text, anchor = 'middle') => text.split('/').map((line, i) => `<text x="${x}" y="${y + i * 14}" text-anchor="${anchor}">${line}</text>`).join('');
// A hollow tube along a path: an outline with a lighter stroke inside.
const tube = (d, w, fill = C.organ, edge = C.edge) => p(d, 'none', edge, w) + p(d, 'none', fill, w - 3);
const dot = (x, y, r, fill = C.hit, stroke = '#fff') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
const hit = (d, w = 4) => p(d, 'none', C.hit, w);
const area = (d) => p(d, C.hit, C.hit, 1.5, 'fill-opacity=".45"');
const lines = (list, stroke, w) => list.map((d) => p(d, 'none', stroke, w)).join('');

const pictures = {
  biliary: {
    alt: 'Gallbladder, bile ducts and duodenum from the front',
    base: p('M8 8H352V44C300 62 262 58 232 72C190 92 150 84 118 74C78 62 40 84 8 104Z', C.liver)
      + tube('M196 40L218 78L246 40', 13, C.bile, C.bileEdge)
      + p('M336 128C300 118 262 112 234 100C214 92 200 88 186 90', 'none', C.red, 5) + p('M190 90C172 88 158 94 146 104', 'none', C.red, 3.5)
      + p('M232 254C196 262 168 262 158 244C150 226 152 214 166 206', 'none', C.edge, 0)
      + tube('M218 76V196C218 214 208 222 190 228', 13, C.bile, C.bileEdge)
      + tube('M150 124C168 120 172 146 188 144C202 143 206 156 216 164', 9, C.bile, C.bileEdge)
      + p('M30 172C22 146 44 112 82 98C108 88 134 96 146 108C156 118 154 130 142 134C132 138 124 134 114 142C94 160 82 196 54 196C42 196 34 186 30 172Z', C.bile, C.bileEdge)
      + tube('M120 262C120 236 128 206 160 206C184 206 184 232 184 262', 26)
      + t(296, 34, 'Liver') + t(74, 150, 'Gallbladder') + t(230, 192, 'Common bile duct', 'start') + t(230, 140, 'Common/hepatic duct', 'start') + t(262, 96, 'Artery', 'start') + t(60, 244, 'Duodenum'),
    marks: {
      node: [dot(172, 108, 7), 128, 30, 168, 98],
      triangle: [area('M152 116C170 90 188 90 211 92V154C202 140 196 138 186 137C176 136 170 116 152 116Z'), 128, 30, 180, 108],
      pouch: [area('M118 138C128 132 136 138 144 133C156 128 154 114 144 108C128 108 116 122 118 138Z'), 150, 184, 134, 138],
      valves: [lines(['M160 119L156 130', 'M168 122L163 133', 'M174 130L168 139', 'M181 138L178 149', 'M189 139L189 150', 'M197 141L194 152', 'M204 146L199 157'], C.hit, 2.5), 160, 188, 180, 152],
      luschka: [lines(['M66 72L72 102', 'M84 68L90 96', 'M102 70L106 92'], C.hit, 3), 40, 42, 66, 76],
      oddi: [hit('M197 215L204 232', 5) + hit('M187 220L192 236', 5), 252, 246, 208, 228],
      mirizzi: [dot(150, 124, 11) + p('M200 104C210 116 210 134 200 146', 'none', C.hit, 3), 126, 184, 144, 138],
      klatskin: [area('M202 58C208 46 230 46 236 58C234 78 228 92 218 92C208 92 204 76 202 58Z'), 300, 66, 238, 70],
    },
  },
  pancreas: {
    alt: 'Duodenum and pancreas from the front, with the bile and pancreatic ducts',
    base: p('M262 146C262 112 250 74 226 26', 'none', C.dark, 5)
      + tube('M142 46C96 40 72 62 72 100V166C72 206 96 216 136 216H214C250 216 262 196 262 158', 34) + tube('M262 160C264 130 300 134 302 162C304 196 290 214 316 232', 28)
      + p('M92 82C108 64 138 68 158 86C178 100 196 92 226 78C262 62 306 52 338 58C350 64 344 82 330 88C294 96 262 104 232 116C206 126 190 132 184 146C178 172 162 192 124 194C96 194 90 178 90 150Z', C.fat)
      + p('M186 134V262', 'none', C.blue, 9) + p('M206 126V262', 'none', C.red, 8)
      + p('M150 8V70C150 112 132 146 94 154', 'none', C.bileEdge, 9) + p('M150 8V70C150 112 132 146 94 154', 'none', C.bile, 6)
      + p('M330 72C270 80 230 98 190 112C156 124 130 158 94 158', 'none', '#8a7a4a', 5) + p('M330 72C270 80 230 98 190 112C156 124 130 158 94 158', 'none', '#fff', 2.5)
      + p('M158 126C138 118 118 112 92 112', 'none', '#8a7a4a', 4) + p('M158 126C138 118 118 112 92 112', 'none', '#fff', 2)
      + t(290, 44, 'Pancreas') + t(162, 16, 'Common/bile duct', 'start') + t(236, 22, 'Crus', 'start') + t(36, 236, 'Duodenum', 'start') + t(330, 252, 'Jejunum') + t(182, 258, 'Vein', 'end') + t(214, 258, 'Artery', 'start'),
    marks: {
      wirsung: [hit('M330 72C270 80 230 98 190 112C156 124 130 158 94 158', 3.5), 296, 146, 262, 88],
      santorini: [hit('M158 126C138 118 118 112 92 112', 3.5), 20, 58, 100, 108],
      vater: [dot(91, 157, 8), 20, 196, 80, 162],
      treitz: [hit('M262 146C262 128 260 116 257 104', 6) + hit('M247 70C242 56 236 42 226 26', 6), 330, 122, 270, 128],
      passaro: [area('M150 66L78 204L214 102Z'), 30, 26, 128, 100],
    },
  },
  stomach: {
    alt: 'Esophagus and stomach from the front, with the vagus nerves',
    base: p('M8 66C90 28 124 58 148 60M184 60C230 34 290 36 352 70', 'none', C.dark, 6)
      + p('M148 8V84C148 112 142 132 122 150C104 164 84 164 66 160L60 190C94 204 122 204 156 212C214 226 282 206 300 142C312 92 290 44 246 46C212 48 196 62 184 88V8Z', C.organ)
      + p('M140 8C140 60 142 84 140 104', 'none', C.nerve, 4) + p('M192 8C192 40 190 56 186 74', 'none', C.nerve, 4, 'stroke-dasharray="7 4"')
      + p('M140 104C134 128 118 142 92 150', 'none', C.nerve, 3) + lines(['M136 118L152 124', 'M128 132L142 142', 'M112 144L120 158', 'M96 150L98 166'], C.nerve, 2)
      + t(166, 26, '') + t(214, 18, 'Esophagus', 'start') + t(230, 150, 'Stomach') + t(38, 208, 'Pylorus') + t(312, 40, 'Diaphragm') + t(128, 28, 'Vagus', 'end'),
    marks: {
      his: [hit('M184 66V88C192 70 200 60 214 52', 5), 262, 104, 196, 82],
      latarjet: [hit('M140 104C134 128 118 142 92 150', 4) + lines(['M112 144L120 158', 'M96 150L98 166', 'M92 150L78 156'], C.hit, 3), 50, 106, 112, 136],
      grassi: [hit('M191 40C206 40 222 42 240 58', 4), 272, 88, 230, 54],
      dieulafoy: [dot(168, 104, 6) + lines(['M168 104L176 114', 'M168 104L160 114'], C.hit, 2.5), 232, 108, 180, 105],
    },
  },
  bypass: {
    alt: 'Gastric bypass: a small pouch joined to the Roux limb, which meets the biliopancreatic limb lower down',
    base: p('M196 50C214 24 262 26 278 64C294 112 262 160 204 164C168 166 142 152 116 148L112 126C140 128 166 124 180 104C190 88 186 66 196 50Z', C.organ)
      + tube('M116 137C76 126 40 142 42 178C44 214 96 214 190 218', 22, '#f0cf8f') + tube('M152 52C196 92 226 130 216 166C210 192 190 200 194 222', 22, C.bile, C.bileEdge)
      + tube('M192 218C196 236 204 250 214 274', 22, '#c9bfa0') + p('M181 212L206 212L204 224L184 226Z', '#c9bfa0', 'none', 0)
      + tube('M150 -4V40', 20) + p('M134 34C134 30 166 30 170 38C174 52 172 66 160 72C144 76 134 66 134 34Z', C.organ)
      + t(246, 84, 'Bypassed/stomach') + t(122, 44, 'Pouch/under 30 mL', 'end') + t(176, 12, 'Esophagus', 'start') + t(22, 128, 'Duodenum', 'start'),
    marks: {
      limbs: [lines(['M178 82L192 90L190 74', 'M210 142L219 155L226 141', 'M202 184L197 199L212 195'], '#2f4f27', 3) + lines(['M36 172L42 186L49 172', 'M112 206L126 214L112 222'], '#8a5f10', 3)
        + t(236, 186, 'Roux limb (food)/100 to 150 cm', 'start') + t(12, 240, 'Biliopancreatic limb/(bile, enzymes)/about 50 cm', 'start') + t(226, 250, 'Common channel/(both)', 'start')],
    },
  },
  heller: {
    alt: 'Esophagus and stomach from the front, with the muscle cut from the lower esophagus onto the upper stomach',
    base: p('M160 4H212V150C216 108 240 74 274 74C316 76 336 122 326 176C318 220 290 252 262 268H130C146 246 158 214 160 178Z', C.organ)
      + lines(['M168 6V120', 'M204 6V138'], '#c9a08a', 1.5) + p('M8 118C60 96 116 100 156 112M216 116C236 44 310 46 352 96', 'none', C.dark, 6)
      + t(228, 24, 'Esophagus', 'start') + t(276, 226, 'Stomach') + t(40, 96, 'Diaphragm'),
    marks: {
      cut: [p('M186 30C198 58 200 110 200 150C200 172 196 188 188 196C178 188 173 172 173 150C173 110 176 58 186 30Z', '#f6d3c8', C.hit, 3) + lines(['M186 52V178', 'M180 80V170', 'M193 80V170'], '#dd9c8b', 1.2)
        + lines(['M108 30H180', 'M108 150H168', 'M108 196H182'], C.edge, 1.2) + lines(['M122 36V144', 'M122 156V190'], '#1d2521', 2.5)
        + lines(['M116 42L122 33L128 42', 'M116 138L122 147L128 138', 'M116 162L122 153L128 162', 'M116 184L122 193L128 184'], '#1d2521', 2.5)
        + t(110, 76, '5 to 6 cm', 'end') + t(110, 178, '2 to 2.5 cm', 'end') + t(218, 176, 'Mucosa/showing', 'start')],
    },
  },
  pharynx: {
    alt: 'Back wall of the throat seen from behind, with muscle fibers',
    base: p('M118 8H242L226 160V262H134V160Z', C.muscle)
      + lines([20, 40, 60, 80, 100].map((y) => `M134 ${y + 38}L180 ${y}L226 ${y + 38}`), '#b0705c', 2)
      + p('M128 156H232V186H128Z', '#cf8a75') + lines(['M130 163H230', 'M130 171H230', 'M130 179H230'], '#9a5946', 2)
      + lines([200, 212, 224, 236, 248].map((y) => `M136 ${y}H224`), '#b0705c', 1.5)
      + p('M180 108L144 154H216Z', C.skin, '#9a5946', 1.5)
      + t(252, 74, 'Thyropharyngeus/(oblique)', 'start') + t(244, 170, 'Cricopharyngeus', 'start') + t(238, 234, 'Esophagus', 'start') + t(20, 20, 'From behind', 'start'),
    marks: {
      killian: [area('M180 108L144 154H216Z'), 62, 112, 152, 138],
      zenker: [p('M164 140C150 146 142 168 146 196C150 220 200 222 206 196C210 168 206 148 194 140Z', C.hit, C.hit, 1.5, 'fill-opacity=".75"'), 60, 188, 138, 190],
    },
  },
  diaphragm: {
    alt: 'Diaphragm seen from below, front at the top',
    base: p('M180 20C270 20 336 70 336 136C336 196 270 240 216 246L198 214H162L144 246C90 240 24 196 24 136C24 70 90 20 180 20Z', C.muscle)
      + p('M180 92C214 84 262 96 284 128C260 142 224 134 202 146C188 152 172 152 158 146C136 134 100 142 76 128C98 96 146 84 180 92Z', C.bone)
      + p('M166 6H194V26H166Z', C.bone) + p('M154 238C154 216 206 216 206 238C206 256 154 256 154 238Z', C.bone)
      + `<ellipse cx="136" cy="118" rx="14" ry="11" fill="${C.blue}" stroke="${C.edge}"/><ellipse cx="196" cy="168" rx="13" ry="9" fill="${C.organ}" stroke="${C.edge}"/><circle cx="184" cy="204" r="11" fill="${C.red}" stroke="${C.edge}"/>`
      + t(202, 14, 'Sternum', 'start') + t(136, 102, 'Vena cava') + t(212, 172, 'Esophagus', 'start') + t(200, 208, 'Aorta', 'start') + t(180, 266, 'Spine') + t(14, 30, 'Patient’s/right', 'start') + t(346, 30, 'Patient’s/left', 'end'),
    marks: {
      bochdalek: [p('M250 226C276 218 304 200 316 180C296 176 262 196 250 226Z', C.hit), 340, 246, 300, 206],
      morgagni: [p('M160 24C148 24 136 27 128 31C134 42 150 42 162 36Z', C.hit), 90, 66, 136, 40],
    },
  },
  colon: {
    alt: 'Colon with its arteries from the front',
    base: p('M180 4V200', 'none', C.red, 11) + p('M182 196L154 232M178 196L208 226', 'none', C.red, 8)
      + p('M180 40C164 52 150 76 146 96C140 130 118 170 98 200', 'none', C.red, 4.5) + p('M152 78C130 70 112 74 96 84M142 118C120 116 108 120 94 128M170 48C172 60 160 66 162 78', 'none', C.red, 3)
      + p('M180 128C204 140 214 170 214 214C214 236 206 246 200 254', 'none', C.red, 4.5) + p('M194 138C222 118 244 114 270 112M210 160C236 164 254 172 268 180M214 184C228 196 238 200 246 214', 'none', C.red, 3)
      + p('M96 200V92C100 78 116 84 140 86C176 94 214 88 250 78C268 72 270 84 270 100V176C268 196 256 204 242 216C228 226 222 232 214 238', 'none', C.red, 2.5)
      + tube('M72 236V82C72 54 96 60 126 64C176 76 214 70 262 50C292 40 296 62 294 88V172C294 202 268 214 250 234C234 252 214 244 202 256V282', 25)
      + p('M72 236V246', 'none', C.edge, 0) + p('M64 246C58 262 74 270 84 262', 'none', C.edge, 5) + tube('M116 220C100 212 92 220 76 218', 12)
      + p('M50 60V250M318 50V214', 'none', C.dark, 0)
      + t(24, 150, 'Side/wall') + t(192, 18, 'Aorta', 'start') + t(136, 44, 'Superior/mesenteric', 'end') + t(178, 166, 'Inferior/mesenteric', 'end') + t(214, 268, 'Rectum', 'start'),
    marks: {
      griffith: [area('M258 34C294 24 314 46 312 86L262 96C262 80 262 78 246 80Z'), 340, 18, 304, 50],
      sudeck: [dot(210, 240, 9), 310, 240, 224, 240],
      drummond: [hit('M96 200V92C100 78 116 84 140 86C176 94 214 88 250 78C268 72 270 84 270 100V176C268 196 256 204 242 216C228 226 222 232 214 238', 3.5), 234, 146, 266, 146],
      riolan: [hit('M166 58C184 62 192 74 198 88C206 100 194 112 206 128', 4.5), 236, 50, 200, 82],
      toldt: [hit('M50 72V240', 4) + hit('M317 62V196', 4), 14, 206, 44, 206],
    },
  },
  liver: {
    alt: 'Liver from the front',
    base: p('M170 8H204V60H170Z', C.blue) + p('M20 118C20 58 84 28 166 34C240 34 300 48 344 76C330 112 280 130 238 148C196 172 160 208 110 218C56 222 20 186 20 118Z', C.liver)
      + p('M118 214C112 236 124 256 138 250C152 244 150 220 142 206Z', C.bile, C.bileEdge) + p('M232 38C230 84 236 118 234 150', 'none', C.edge, 1.5)
      + t(214, 22, 'Vena cava', 'start') + t(158, 246, 'Gallbladder', 'start') + t(248, 84, 'Falciform/ligament', 'start') + t(20, 256, 'Patient’s right', 'start'),
    marks: { cantlie: [p('M132 206C144 146 166 90 186 38', 'none', C.hit, 4.5, 'stroke-dasharray="9 7"'), 72, 110, 146, 138] },
  },
  groin: {
    alt: 'Right groin from the front, with the layers cleared away',
    base: p('M262 4H352V214H290C282 150 268 70 262 4Z', C.muscle) + lines(['M290 8L306 206', 'M316 8L326 206'], '#c08674', 1.5)
      + p('M8 20C30 14 52 28 50 52C46 72 28 84 8 86Z', C.bone) + p('M290 204C306 192 340 194 352 198V252C322 252 300 244 262 252C240 256 214 262 196 266L194 254C226 246 262 232 290 204Z', C.bone)
      + p('M128 268C130 228 140 200 156 176', 'none', C.nerve, 8) + p('M166 268C166 226 172 196 178 166C182 150 190 142 196 128', 'none', C.red, 14) + p('M196 268C196 236 200 210 204 184', 'none', C.blue, 15)
      + p('M184 152C202 146 220 112 238 20', 'none', C.red, 4) + p('M190 156C208 150 226 114 244 20', 'none', C.blue, 3)
      + p('M46 56C110 108 200 176 290 206', 'none', '#fff', 11) + p('M46 56C110 108 200 176 290 206', 'none', C.dark, 7)
      + `<ellipse cx="152" cy="112" rx="13" ry="9" fill="${C.skin}" stroke="${C.edge}" stroke-width="1.5" transform="rotate(36 152 112)"/>`
      + t(58, 30, 'Iliac/spine', 'start') + t(308, 110, 'Rectus') + t(320, 232, 'Pubis') + t(230, 14, 'Epigastric/vessels', 'end') + t(148, 94, 'Deep ring', 'start') + t(108, 262, 'Nerve', 'end') + t(166, 246, 'A') + t(196, 246, 'V'),
    marks: {
      hesselbach: [area('M247 24L264 24C270 80 280 148 288 200C256 188 226 172 200 156C222 140 238 96 247 24Z'), 206, 74, 250, 118],
      poupart: [hit('M46 56C110 108 200 176 290 206', 7), 40, 150, 98, 104],
      cooper: [hit('M288 208C262 234 228 248 196 257', 6), 262, 268, 250, 236],
      gimbernat: [area('M288 206C268 200 250 192 238 186C240 204 246 220 256 230C270 222 282 212 288 206Z'), 224, 222, 244, 208],
      cloquet: [dot(220, 200, 8), 268, 262, 228, 210],
    },
  },
  uterus: {
    alt: 'Uterus, tubes and ovaries from the front, with the round ligaments running out to the groin',
    base: p('M136 70C100 44 62 44 40 74', 'none', C.edge, 11) + p('M136 70C100 44 62 44 40 74', 'none', C.organ, 8) + p('M224 70C260 44 298 44 320 74', 'none', C.edge, 11) + p('M224 70C260 44 298 44 320 74', 'none', C.organ, 8)
      + lines(['M40 74L30 78', 'M40 74L34 86', 'M40 74L44 88', 'M320 74L330 78', 'M320 74L326 86', 'M320 74L316 88'], C.edge, 3)
      + p('M130 92L88 98M230 92L272 98', 'none', C.dark, 5)
      + `<ellipse cx="74" cy="98" rx="20" ry="12" fill="${C.bone}" stroke="${C.edge}" stroke-width="1.5"/><ellipse cx="286" cy="98" rx="20" ry="12" fill="${C.bone}" stroke="${C.edge}" stroke-width="1.5"/>`
      + p('M140 86C112 112 74 144 26 164', 'none', C.edge, 13) + p('M140 86C112 112 74 144 26 164', 'none', C.fat, 10) + p('M220 86C248 112 286 144 334 164', 'none', C.edge, 13) + p('M220 86C248 112 286 144 334 164', 'none', C.fat, 10)
      + `<ellipse cx="24" cy="165" rx="10" ry="13" fill="${C.skin}" stroke="${C.edge}" stroke-width="1.5"/><ellipse cx="336" cy="165" rx="10" ry="13" fill="${C.skin}" stroke="${C.edge}" stroke-width="1.5"/>`
      + p('M296 236C264 228 232 220 214 204C204 190 214 176 208 162C204 148 216 136 212 122C210 108 216 100 222 92', 'none', C.red, 5) + p('M64 236C96 228 128 220 146 204C156 190 146 176 152 162C156 148 144 136 148 122C150 108 144 100 138 92', 'none', C.red, 5)
      + p('M132 66C146 42 214 42 228 66C234 96 212 140 206 176C204 192 206 210 206 222H154C154 210 156 192 154 176C148 140 126 96 132 66Z', C.dark) + p('M150 222H210V264H150Z', C.organ)
      + t(180, 100, 'Uterus') + t(180, 248, 'Vagina') + t(286, 34, 'Tube') + t(74, 82, 'Ovary') + t(300, 196, 'Deep/inguinal ring') + t(60, 256, 'Uterine artery'),
    marks: { sampson: [hit('M222 88C250 114 288 145 332 163', 3.5) + hit('M138 88C110 114 72 145 28 163', 3.5), 238, 164, 262, 130] },
  },
  belly: {
    alt: 'Front of the abdomen',
    base: p('M60 4C52 60 58 100 50 140C44 180 36 220 32 268H328C324 220 316 180 310 140C302 100 308 60 300 4Z', C.skin)
      + p('M130 4C116 70 118 150 158 262H202C242 150 244 70 230 4Z', C.muscle) + p('M180 4V262', 'none', '#fff', 4) + lines(['M124 50H236', 'M121 92H239'], '#fff', 2.5)
      + p('M130 166Q180 150 230 166', 'none', '#b0705c', 2, 'stroke-dasharray="4 4"')
      + `<ellipse cx="180" cy="132" rx="6" ry="8" fill="${C.dark}" stroke="${C.edge}"/>`
      + p('M50 178C62 172 74 182 78 196M310 178C298 172 286 182 282 196', 'none', C.edge, 4)
      + t(180, 34, 'Rectus') + t(192, 128, 'Umbilicus', 'start') + t(84, 204, 'Iliac spine', 'start') + t(20, 18, 'Right', 'start') + t(340, 18, 'Left', 'end'),
    marks: {
      spigel: [p('M231 156C246 148 262 158 258 172C254 186 236 186 226 178Z', C.hit), 318, 222, 262, 176],
      douglas: [hit('M130 166Q180 150 230 166', 5), 278, 214, 214, 166],
      mcburney: [p('M62 184L180 132', 'none', C.hit, 2, 'stroke-dasharray="4 4"') + dot(101, 167, 7), 58, 112, 94, 157],
      smj: [dot(180, 132, 12), 116, 98, 166, 126],
    },
  },
  back: {
    alt: 'Left side of the lower back from behind',
    base: p('M60 4H320C316 70 312 120 322 170L300 266H60Z', C.skin)
      + p('M44 4H98V266H44Z', C.muscle) + lines(['M58 6V264', 'M72 6V264', 'M86 6V264'], '#c08674', 1.5)
      + p('M98 44C156 48 206 68 238 98L230 112C196 84 150 66 98 62Z', C.bone)
      + p('M98 262C110 214 150 190 208 188C252 188 286 204 304 224L300 266H98Z', C.bone)
      + p('M98 150C130 158 158 176 176 192L202 188C188 164 176 120 172 86C142 72 116 66 98 64Z', 'none', C.edge, 0)
      + p('M236 104C216 130 214 160 218 188C254 190 282 200 304 218C318 170 312 130 314 96C290 92 260 92 236 104Z', C.muscle) + lines(['M252 104C236 132 238 160 246 190', 'M278 98C268 130 270 166 280 198'], '#c08674', 1.5)
      + p('M98 118C128 128 152 158 172 190', 'none', '#b0705c', 3) + p('M98 118C128 128 152 158 172 190L98 236Z', C.muscle, '#b0705c', 1.5, 'fill-opacity=".55"')
      + t(71, 134, 'Back/muscles') + t(180, 52, '12th rib', 'start') + t(204, 230, 'Iliac crest') + t(272, 138, 'External/oblique') + t(130, 186, 'Latissimus/dorsi') + t(196, 22, 'Left side, from behind', 'start'),
    marks: {
      petit: [area('M174 190C166 178 158 168 150 156C176 146 200 128 217 122C214 146 215 166 217 187C202 187 188 188 174 190Z'), 240, 78, 200, 146],
      grynfeltt: [area('M100 66C140 70 172 82 196 98C186 112 168 122 144 136C130 126 114 122 100 116Z'), 256, 66, 176, 100],
    },
  },
  anus: {
    alt: 'Rectum and anal canal cut open from the front',
    base: p('M20 60L66 52L70 196L34 214Z', C.bone) + p('M340 60L294 52L290 196L326 214Z', C.bone) + p('M66 52L84 62L82 196L70 196ZM294 52L276 62L278 196L290 196Z', C.muscle)
      + p('M84 104L142 156L140 172L84 122ZM276 104L218 156L220 172L276 122Z', '#cf8a75')
      + p('M118 4C104 50 110 110 146 154L146 262H214V154C250 110 256 50 242 4Z', C.skin)
      + p('M118 4C104 50 110 110 146 154V252H156V150C124 110 118 50 130 4ZM242 4C256 50 250 110 214 154V252H204V150C236 110 242 50 230 4Z', C.dark)
      + p('M128 176H144V252H128ZM216 176H232V252H216Z', '#cf8a75')
      + p('M156 204C168 210 192 210 204 204', 'none', C.edge, 2, 'stroke-dasharray="4 3"')
      + lines(['M121 32C140 28 154 34 164 44', 'M241 64C220 60 206 66 196 76', 'M124 98C142 92 156 98 166 108'], C.edge, 3)
      + lines(['M162 172V202', 'M171 172V205', 'M180 172V206', 'M189 172V205', 'M198 172V202'], C.edge, 2)
      + t(180, 22, 'Rectum') + t(240, 222, 'Sphincter', 'start') + t(300, 34, 'Pelvic wall') + t(98, 216, 'Dentate/line', 'end') + p('M100 214L152 206', 'none', C.edge, 1),
    marks: {
      houston: [lines(['M121 32C140 28 154 34 164 44', 'M241 64C220 60 206 66 196 76', 'M124 98C142 92 156 98 166 108'], C.hit, 5), 180, 134, 200, 84],
      morgagni: [lines(['M162 172V202', 'M171 172V205', 'M180 172V206', 'M189 172V205', 'M198 172V202'], C.hit, 3.5), 262, 148, 206, 182],
      alcock: [dot(79, 158, 8) + dot(281, 158, 8), 26, 244, 72, 170],
    },
  },
  pelvis: {
    alt: 'Male pelvis cut down the middle, front on the left',
    base: p('M8 90C60 84 250 84 352 60V268H8Z', C.skin)
      + p('M30 148C44 138 62 146 64 168C66 190 54 204 40 200C26 194 20 162 30 148Z', C.bone)
      + p('M352 30C312 44 296 80 300 120C304 160 290 200 262 224L276 236C314 212 330 170 330 130C330 100 340 80 352 74Z', C.bone)
      + p('M82 128C104 106 150 108 168 132C176 156 160 180 134 184C104 186 78 160 82 128Z', '#f3e6a8') + p('M116 184C134 178 160 182 164 200C164 218 136 224 120 214C108 204 108 190 116 184Z', C.dark)
      + tube('M284 40C276 80 270 110 250 138C230 164 214 186 210 212C208 232 218 246 222 264', 34)
      + p('M168 130C174 146 178 160 190 158C204 154 214 120 246 84', 'none', C.blue, 0) + p('M8 100C60 96 86 108 100 112C130 104 160 114 170 132C176 150 182 164 194 152C206 136 220 122 232 112C244 100 250 84 256 60', 'none', '#7f9dbb', 2.5)
      + t(46, 176, 'Pubis') + t(124, 146, 'Bladder') + t(136, 206, 'Prostate') + t(236, 152, 'Rectum') + t(326, 56, 'Sacrum') + t(12, 90, 'Peritoneum', 'start') + t(12, 250, 'Front', 'start') + t(346, 250, 'Back', 'end'),
    marks: {
      denon: [hit('M184 166C174 184 176 200 188 222', 5), 150, 256, 184, 218],
      waldeyer: [hit('M303 146C276 156 252 176 234 206', 5), 250, 250, 256, 184],
      retzius: [area('M66 140C72 132 78 128 82 128C78 160 96 178 112 184C108 194 112 206 116 212C94 212 74 206 62 198C68 180 70 158 66 140Z'), 60, 236, 84, 190],
      blumer: [area('M172 134C176 150 182 164 194 152C204 138 214 128 224 118C212 106 182 112 172 134Z'), 178, 40, 190, 122],
    },
  },
  breast: {
    alt: 'Breast and chest wall cut from the side',
    base: p('M8 4H42V266H8Z', C.skin) + [26, 74, 122, 170, 218].map((y) => `<ellipse cx="26" cy="${y}" rx="13" ry="15" fill="${C.bone}" stroke="${C.edge}" stroke-width="1.5"/>`).join('')
      + p('M46 40C60 36 68 60 66 92C64 120 54 136 46 138Z', '#cf8a75') + p('M76 4C94 40 96 140 80 220C76 224 70 222 70 216C78 150 78 60 66 4Z', C.muscle)
      + p('M94 14C130 34 206 84 258 126C272 138 272 158 258 168C214 200 140 232 88 236C102 170 104 80 94 14Z', C.fat)
      + [[150, 92], [176, 118], [150, 130], [184, 152], [146, 166], [170, 186]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="${C.organ}" stroke="${C.edge}"/>`).join('')
      + lines(['M161 96C200 116 230 138 268 146', 'M187 120C216 132 240 142 268 147', 'M161 132C200 140 236 146 268 148', 'M195 152C220 152 240 150 268 149', 'M157 166C200 162 240 154 268 150'], C.edge, 1.5)
      + p('M254 122C272 134 274 160 254 172', 'none', '#b0705c', 7) + p('M266 138H280V156H266Z', '#b0705c')
      + lines(['M99 62C116 60 128 56 142 46', 'M102 112C124 106 160 90 186 72', 'M100 172C124 190 150 204 164 212', 'M102 140C122 146 130 150 134 152'], '#fff', 3)
      + t(290, 152, 'Nipple', 'start') + t(110, 258, 'Pectoralis major', 'start') + p('M106 252L80 206', 'none', C.edge, 1) + t(104, 14, 'Pectoralis minor', 'start') + p('M102 14L60 56', 'none', C.edge, 1),
    marks: {
      cooper: [lines(['M99 62C116 60 128 56 142 46', 'M102 112C124 106 160 90 186 72', 'M100 172C124 190 150 204 164 212'], C.hit, 4), 236, 50, 180, 74],
      rotter: [dot(70, 74, 5) + dot(72, 94, 6) + dot(71, 114, 5), 140, 106, 82, 96],
      montgomery: [dot(259, 128, 4.5) + dot(266, 134, 4) + dot(262, 166, 4.5), 312, 98, 270, 124],
    },
  },
  thyroid: {
    alt: 'Thyroid, trachea and voice box from behind',
    base: p('M146 60H214V266H146Z', '#dfe6e2') + lines([84, 104, 124, 144, 164, 184, 204, 224, 244].map((y) => `M148 ${y}H212`), '#9fb0a8', 2)
      + p('M130 4C134 30 138 44 144 66H216C222 44 226 30 230 4Z', '#cfdad4')
      + p('M144 74C120 52 98 64 92 104C86 150 92 196 116 204C138 208 148 186 146 150ZM216 74C240 52 262 64 268 104C274 150 268 196 244 204C222 208 212 186 214 150Z', '#cf8f80')
      + p('M92 4C96 30 104 48 108 68M268 4C264 30 256 48 252 68', 'none', C.red, 5) + p('M60 196C80 190 90 176 100 160M300 196C280 190 270 176 260 160', 'none', C.red, 5)
      + p('M140 266C142 220 152 170 150 118C150 98 146 88 144 70M220 266C218 220 208 170 210 118C210 98 214 88 216 70', 'none', C.nerve, 4)
      + p('M112 4C118 26 122 40 136 54M248 4C242 26 238 40 224 54', 'none', C.nerve, 3)
      + [[104, 96], [104, 178], [256, 96], [256, 178]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="8" fill="${C.fat}" stroke="${C.edge}"/>`).join('')
      + t(180, 36, 'Larynx') + t(180, 260, 'Trachea') + t(284, 128, 'Thyroid', 'start') + t(230, 252, 'Recurrent/nerve', 'start') + t(8, 18, 'From behind', 'start') + t(28, 214, 'Artery', 'start'),
    marks: {
      berry: [hit('M144 80C148 88 148 100 146 112', 8) + hit('M216 80C212 88 212 100 214 112', 8), 180, 146, 210, 106],
      zuck: [area('M126 118C142 116 156 126 154 138C150 150 136 154 124 148Z') + area('M234 118C218 116 204 126 206 138C210 150 224 154 236 148Z'), 56, 124, 122, 132],
      galli: [hit('M112 4C118 26 122 40 136 54', 4) + hit('M248 4C242 26 238 40 224 54', 4), 312, 44, 246, 30],
    },
  },
  vessels: {
    alt: 'Aorta and vena cava dividing into the iliac vessels, from the front',
    base: p('M144 4V152', 'none', C.blue, 32) + p('M150 150C190 176 224 214 244 268', 'none', C.blue, 24) + p('M138 150C122 186 108 226 100 268', 'none', C.blue, 24)
      + p('M194 4V126', 'none', C.red, 30) + p('M190 120C160 156 134 202 122 268', 'none', '#fff', 23) + p('M190 120C160 156 134 202 122 268', 'none', C.red, 19) + p('M196 120C222 156 252 206 268 268', 'none', '#fff', 23) + p('M196 120C222 156 252 206 268 268', 'none', C.red, 19)
      + p('M194 4V122', 'none', C.red, 30) + dot(193, 128, 9, C.red, C.red) + p('M206 74C228 82 236 104 238 128', 'none', C.red, 7)
      + t(90, 40, 'Vena cava') + t(216, 26, 'Aorta', 'start') + t(246, 96, 'Inferior/mesenteric', 'start') + t(290, 230, 'Left iliac/artery', 'start') + t(20, 254, 'Right', 'start'),
    marks: {
      leriche: [area('M179 96H209V122C218 134 224 144 230 154L214 164C206 152 200 142 194 136C188 142 180 152 174 162L158 152C166 140 174 130 179 122Z'), 268, 150, 220, 136],
      may: [area('M150 152C166 160 178 172 188 184L172 200C164 190 154 180 142 172Z'), 60, 134, 142, 164],
      zuckorgan: [area('M178 66C170 74 168 100 176 114C184 118 186 108 184 92C184 82 184 72 178 66Z') + area('M210 88C218 92 220 106 212 114C206 114 206 98 210 88Z'), 98, 92, 166, 92],
    },
  },
  goodsall: {
    alt: 'Skin around the anus with fistula openings, front at the top',
    base: `<circle cx="180" cy="136" r="118" fill="${C.skin}" stroke="${C.edge}" stroke-width="1.5"/><circle cx="180" cy="136" r="30" fill="${C.dark}" stroke="${C.edge}" stroke-width="1.5"/>`
      + p('M40 136H320', 'none', C.edge, 1.5, 'stroke-dasharray="5 5"') + t(180, 34, 'Front') + t(180, 246, 'Back') + t(180, 140, 'Anus'),
    marks: { rule: [hit('M112 72L158 114', 3.5) + hit('M248 72L202 114', 3.5) + hit('M92 176C104 222 172 220 180 168', 3.5) + hit('M268 176C256 222 188 220 180 168', 3.5) + [[112, 72], [248, 72], [92, 176], [268, 176]].map(([x, y]) => dot(x, y, 6)).join(''), 322, 226, 262, 196] },
  },
};

export function picture(name) {
  const [key, mark] = name.split(' ');
  const { alt, base, marks } = pictures[key];
  const [shape, x1, y1, x2, y2] = marks[mark];
  const frame = (label, inside) => `<figure class="picture"><svg viewBox="0 0 360 272" role="img" aria-label="${label}">${inside}</svg></figure>`;
  // A mark with no arrow, such as a measured cut.
  if (x1 === undefined) return frame(`${alt}.`, base + shape);
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const at = (back, side) => `${(x2 - back * Math.cos(angle) - side * Math.sin(angle)).toFixed(1)} ${(y2 - back * Math.sin(angle) + side * Math.cos(angle)).toFixed(1)}`;
  const shaft = `M${x1} ${y1}L${at(9, 0)}`;
  const head = `M${at(0, 0)}L${at(14, 7)}L${at(14, -7)}Z`;
  return frame(`${alt}. An arrow points to the structure.`, `${base}${shape}
    ${p(shaft, 'none', '#fff', 8)}${p(head, '#fff', '#fff', 5)}${p(shaft, 'none', '#1d2521', 3.5)}${p(head, '#1d2521', '#1d2521', 1)}`);
}
