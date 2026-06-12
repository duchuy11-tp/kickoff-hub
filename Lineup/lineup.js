/**
 * KICKOFF HUB — Lineup Module JavaScript
 * Module: /Lineup/lineup.js
 *
 * Tính năng:
 *   - Render 10 nút đội tuyển lên thanh Team Selector Bar
 *   - Khi click vào đội: vẽ lại sơ đồ chiến thuật 2D với 11 cầu thủ
 *   - Hover cầu thủ: hiện Tooltip Glassmorphism với thông tin chi tiết
 *   - Render danh sách đội hình 11 người ở cột phải
 */

/* ==========================================================================
   DỮ LIỆU 10 ĐỘI TUYỂN
   Mỗi cầu thủ có:
     - number: Số áo
     - name: Tên
     - pos: Vị trí viết tắt
     - posLabel: Vị trí đầy đủ
     - x, y: Tọa độ trên sân (%, tính từ trái-trên)
     - club: Câu lạc bộ
     - height: Chiều cao
     - weight: Cân nặng
     - goals: Bàn thắng
     - assists: Kiến tạo
     - rating: Hiệu suất (đánh giá)
     - isGK: true nếu là thủ môn
   ========================================================================== */
const TEAMS_DATA = [

  /* =========================================================
     1. ARGENTINA — Sơ đồ 4-3-3
     ========================================================= */
  {
    id: 'argentina',
    name: 'Argentina',
    flag: '🇦🇷',
    formation: '4-3-3',
    players: [
      { number: 23, name: 'E. Martínez',    pos: 'GK', posLabel: 'Thủ môn',               x: 50, y: 91, club: 'Aston Villa',        height: '1m95', weight: '88kg', goals: 0, assists: 0, rating: '—',           isGK: true  },
      { number: 2,  name: 'N. Molina',      pos: 'RB', posLabel: 'Hậu vệ phải',            x: 82, y: 74, club: 'Atlético Madrid',   height: '1m75', weight: '70kg', goals: 0, assists: 2, rating: '—',           isGK: false },
      { number: 13, name: 'C. Romero',      pos: 'CB', posLabel: 'Trung vệ',               x: 62, y: 78, club: 'Tottenham Hotspur', height: '1m85', weight: '79kg', goals: 1, assists: 0, rating: '—',           isGK: false },
      { number: 25, name: 'L. Martínez',    pos: 'CB', posLabel: 'Trung vệ',               x: 38, y: 78, club: 'Manchester United', height: '1m75', weight: '77kg', goals: 0, assists: 0, rating: '—',           isGK: false },
      { number: 3,  name: 'N. Tagliafico',  pos: 'LB', posLabel: 'Hậu vệ trái',            x: 18, y: 74, club: 'Lyon',              height: '1m72', weight: '65kg', goals: 0, assists: 1, rating: '—',           isGK: false },
      { number: 7,  name: 'R. De Paul',     pos: 'CM', posLabel: 'Tiền vệ trung tâm',      x: 70, y: 54, club: 'Atlético Madrid',   height: '1m80', weight: '70kg', goals: 1, assists: 3, rating: '—',           isGK: false },
      { number: 8,  name: 'E. Fernández',   pos: 'CM', posLabel: 'Tiền vệ trung tâm',      x: 50, y: 50, club: 'Chelsea',           height: '1m78', weight: '76kg', goals: 2, assists: 2, rating: '—',           isGK: false },
      { number: 20, name: 'A. Mac Allister',pos: 'CM', posLabel: 'Tiền vệ trung tâm',      x: 30, y: 54, club: 'Liverpool',         height: '1m74', weight: '72kg', goals: 3, assists: 2, rating: '—',           isGK: false },
      { number: 10, name: 'L. Messi',       pos: 'RW', posLabel: 'Tiền đạo phải',          x: 80, y: 27, club: 'Inter Miami',       height: '1m70', weight: '72kg', goals: 8, assists: 5, rating: '3/4 tham gia ghi bàn', isGK: false },
      { number: 9,  name: 'J. Álvarez',     pos: 'CF', posLabel: 'Tiền đạo cắm',           x: 50, y: 21, club: 'Atlético Madrid',   height: '1m70', weight: '71kg', goals: 6, assists: 2, rating: '—',           isGK: false },
      { number: 17, name: 'A. Garnacho',    pos: 'LW', posLabel: 'Tiền đạo trái',          x: 20, y: 27, club: 'Manchester United', height: '1m80', weight: '72kg', goals: 3, assists: 2, rating: '—',           isGK: false },
    ]
  },

  /* =========================================================
     2. BỒ ĐÀO NHA — Sơ đồ 4-3-3
     ========================================================= */
  {
    id: 'portugal',
    name: 'Bồ Đào Nha',
    flag: '🇵🇹',
    formation: '4-3-3',
    players: [
      { number: 22, name: 'D. Costa',       pos: 'GK', posLabel: 'Thủ môn',               x: 50, y: 91, club: 'FC Porto',           height: '1m86', weight: '82kg', goals: 0,  assists: 0, rating: '—',            isGK: true  },
      { number: 20, name: 'J. Cancelo',     pos: 'RB', posLabel: 'Hậu vệ phải',            x: 82, y: 74, club: 'Al Hilal',          height: '1m82', weight: '74kg', goals: 1,  assists: 2, rating: '—',            isGK: false },
      { number: 4,  name: 'R. Dias',        pos: 'CB', posLabel: 'Trung vệ',               x: 62, y: 78, club: 'Manchester City',   height: '1m87', weight: '82kg', goals: 0,  assists: 0, rating: '—',            isGK: false },
      { number: 14, name: 'G. Inácio',      pos: 'CB', posLabel: 'Trung vệ',               x: 38, y: 78, club: 'Sporting CP',       height: '1m85', weight: '80kg', goals: 1,  assists: 0, rating: '—',            isGK: false },
      { number: 19, name: 'N. Mendes',      pos: 'LB', posLabel: 'Hậu vệ trái',            x: 18, y: 74, club: 'PSG',              height: '1m76', weight: '73kg', goals: 0,  assists: 3, rating: '—',            isGK: false },
      { number: 15, name: 'J. Neves',       pos: 'CM', posLabel: 'Tiền vệ trung tâm',      x: 70, y: 54, club: 'PSG',              height: '1m74', weight: '66kg', goals: 1,  assists: 2, rating: '—',            isGK: false },
      { number: 23, name: 'Vitinha',        pos: 'CM', posLabel: 'Tiền vệ trung tâm',      x: 30, y: 54, club: 'PSG',              height: '1m72', weight: '64kg', goals: 2,  assists: 4, rating: '—',            isGK: false },
      { number: 8,  name: 'B. Fernandes',   pos: 'CM', posLabel: 'Tiền vệ công',           x: 50, y: 49, club: 'Manchester United', height: '1m79', weight: '69kg', goals: 6,  assists: 8, rating: '4/5 chuyền',   isGK: false },
      { number: 10, name: 'B. Silva',       pos: 'RW', posLabel: 'Tiền đạo phải',          x: 80, y: 27, club: 'Manchester City',  height: '1m73', weight: '64kg', goals: 4,  assists: 5, rating: '—',            isGK: false },
      { number: 7,  name: 'C. Ronaldo',     pos: 'CF', posLabel: 'Tiền đạo cắm',           x: 50, y: 21, club: 'Al Nassr',         height: '1m87', weight: '83kg', goals: 10, assists: 2, rating: '1/2 trúng đích', isGK: false },
      { number: 17, name: 'R. Leão',        pos: 'LW', posLabel: 'Tiền đạo trái',          x: 20, y: 27, club: 'AC Milan',         height: '1m88', weight: '81kg', goals: 3,  assists: 4, rating: '—',            isGK: false },
    ]
  },

  /* =========================================================
     3. BRAZIL — Sơ đồ 4-2-3-1
     ========================================================= */
  {
    id: 'brazil',
    name: 'Brazil',
    flag: '🇧🇷',
    formation: '4-2-3-1',
    players: [
      { number: 1,  name: 'Alisson',        pos: 'GK', posLabel: 'Thủ môn',               x: 50, y: 91, club: 'Liverpool',         height: '1m93', weight: '91kg', goals: 0, assists: 1, rating: '—',             isGK: true  },
      { number: 2,  name: 'Danilo',         pos: 'RB', posLabel: 'Hậu vệ phải',            x: 82, y: 76, club: 'Juventus',         height: '1m84', weight: '78kg', goals: 0, assists: 1, rating: '—',             isGK: false },
      { number: 4,  name: 'Marquinhos',     pos: 'CB', posLabel: 'Trung vệ',               x: 63, y: 79, club: 'PSG',              height: '1m83', weight: '79kg', goals: 2, assists: 0, rating: '—',             isGK: false },
      { number: 14, name: 'É. Militão',     pos: 'CB', posLabel: 'Trung vệ',               x: 37, y: 79, club: 'Real Madrid',      height: '1m86', weight: '78kg', goals: 1, assists: 0, rating: '—',             isGK: false },
      { number: 6,  name: 'Wendell',        pos: 'LB', posLabel: 'Hậu vệ trái',            x: 18, y: 76, club: 'FC Porto',         height: '1m76', weight: '72kg', goals: 0, assists: 2, rating: '—',             isGK: false },
      { number: 5,  name: 'Casemiro',       pos: 'DM', posLabel: 'Tiền vệ phòng ngự',      x: 63, y: 63, club: 'Manchester United',height: '1m85', weight: '84kg', goals: 3, assists: 1, rating: '—',             isGK: false },
      { number: 8,  name: 'B. Guimarães',   pos: 'DM', posLabel: 'Tiền vệ trung tâm',      x: 37, y: 63, club: 'Newcastle',        height: '1m82', weight: '74kg', goals: 2, assists: 4, rating: '—',             isGK: false },
      { number: 11, name: 'Raphinha',       pos: 'RM', posLabel: 'Tiền vệ phải',            x: 76, y: 44, club: 'Barcelona',        height: '1m76', weight: '68kg', goals: 4, assists: 5, rating: '—',             isGK: false },
      { number: 10, name: 'L. Paquetá',     pos: 'AM', posLabel: 'Tiền vệ công',            x: 50, y: 40, club: 'West Ham',         height: '1m80', weight: '72kg', goals: 3, assists: 3, rating: '—',             isGK: false },
      { number: 7,  name: 'Vinícius Jr',    pos: 'LM', posLabel: 'Tiền vệ trái',            x: 24, y: 44, club: 'Real Madrid',      height: '1m76', weight: '73kg', goals: 7, assists: 4, rating: '2/3 qua người', isGK: false },
      { number: 9,  name: 'Endrick',        pos: 'ST', posLabel: 'Tiền đạo cắm',            x: 50, y: 24, club: 'Real Madrid',      height: '1m73', weight: '75kg', goals: 3, assists: 0, rating: '—',             isGK: false },
    ]
  },

  /* =========================================================
     4. PHÁP — Sơ đồ 4-2-3-1
     ========================================================= */
  {
    id: 'france',
    name: 'Pháp',
    flag: '🇫🇷',
    formation: '4-2-3-1',
    players: [
      { number: 16, name: 'M. Maignan',     pos: 'GK', posLabel: 'Thủ môn',               x: 50, y: 91, club: 'AC Milan',          height: '1m91', weight: '89kg', goals: 0,  assists: 0, rating: '—',              isGK: true  },
      { number: 5,  name: 'J. Koundé',      pos: 'RB', posLabel: 'Hậu vệ phải',            x: 82, y: 76, club: 'Barcelona',        height: '1m80', weight: '75kg', goals: 0,  assists: 2, rating: '—',              isGK: false },
      { number: 4,  name: 'D. Upamecano',   pos: 'CB', posLabel: 'Trung vệ',               x: 63, y: 79, club: 'Bayern Munich',    height: '1m86', weight: '83kg', goals: 1,  assists: 0, rating: '—',              isGK: false },
      { number: 2,  name: 'W. Saliba',      pos: 'CB', posLabel: 'Trung vệ',               x: 37, y: 79, club: 'Arsenal',          height: '1m92', weight: '83kg', goals: 0,  assists: 0, rating: '—',              isGK: false },
      { number: 22, name: 'T. Hernández',   pos: 'LB', posLabel: 'Hậu vệ trái',            x: 18, y: 76, club: 'AC Milan',         height: '1m84', weight: '81kg', goals: 2,  assists: 4, rating: '—',              isGK: false },
      { number: 8,  name: 'A. Tchouaméni',  pos: 'DM', posLabel: 'Tiền vệ trung tâm',      x: 63, y: 63, club: 'Real Madrid',      height: '1m87', weight: '81kg', goals: 3,  assists: 1, rating: '—',              isGK: false },
      { number: 13, name: 'N. Kanté',       pos: 'DM', posLabel: 'Tiền vệ trung tâm',      x: 37, y: 63, club: 'Al Ittihad',       height: '1m68', weight: '68kg', goals: 1,  assists: 2, rating: '—',              isGK: false },
      { number: 11, name: 'O. Dembélé',     pos: 'RM', posLabel: 'Tiền đạo phải',           x: 76, y: 44, club: 'PSG',             height: '1m78', weight: '67kg', goals: 3,  assists: 6, rating: '—',              isGK: false },
      { number: 7,  name: 'A. Griezmann',   pos: 'AM', posLabel: 'Tiền vệ công',            x: 50, y: 40, club: 'Atlético Madrid', height: '1m76', weight: '73kg', goals: 5,  assists: 7, rating: '—',              isGK: false },
      { number: 10, name: 'K. Mbappé',      pos: 'LM', posLabel: 'Tiền đạo trái',           x: 24, y: 44, club: 'Real Madrid',     height: '1m78', weight: '75kg', goals: 12, assists: 4, rating: '1/3 chuyển hóa', isGK: false },
      { number: 9,  name: 'M. Thuram',      pos: 'ST', posLabel: 'Tiền đạo cắm',            x: 50, y: 24, club: 'Inter Milan',     height: '1m92', weight: '90kg', goals: 5,  assists: 2, rating: '—',              isGK: false },
    ]
  },

  /* =========================================================
     5. ĐỨC — Sơ đồ 4-2-3-1
     ========================================================= */
  {
    id: 'germany',
    name: 'Đức',
    flag: '🇩🇪',
    formation: '4-2-3-1',
    players: [
      { number: 1,  name: 'M. ter Stegen',   pos: 'GK', posLabel: 'Thủ môn',              x: 50, y: 91, club: 'Barcelona',          height: '1m87', weight: '85kg', goals: 0, assists: 0, rating: '—',               isGK: true  },
      { number: 6,  name: 'J. Kimmich',      pos: 'RB', posLabel: 'Hậu vệ phải',           x: 82, y: 76, club: 'Bayern Munich',     height: '1m77', weight: '75kg', goals: 2, assists: 5, rating: '—',               isGK: false },
      { number: 2,  name: 'A. Rüdiger',      pos: 'CB', posLabel: 'Trung vệ',              x: 63, y: 79, club: 'Real Madrid',        height: '1m90', weight: '85kg', goals: 1, assists: 0, rating: '—',               isGK: false },
      { number: 4,  name: 'J. Tah',          pos: 'CB', posLabel: 'Trung vệ',              x: 37, y: 79, club: 'Bayer Leverkusen',  height: '1m95', weight: '94kg', goals: 0, assists: 0, rating: '—',               isGK: false },
      { number: 18, name: 'M. Mittelstädt',  pos: 'LB', posLabel: 'Hậu vệ trái',           x: 18, y: 76, club: 'Stuttgart',         height: '1m80', weight: '71kg', goals: 1, assists: 2, rating: '—',               isGK: false },
      { number: 23, name: 'R. Andrich',      pos: 'DM', posLabel: 'Tiền vệ trung tâm',     x: 63, y: 63, club: 'Bayer Leverkusen',  height: '1m87', weight: '83kg', goals: 1, assists: 1, rating: '—',               isGK: false },
      { number: 16, name: 'A. Pavlović',     pos: 'DM', posLabel: 'Tiền vệ trung tâm',     x: 37, y: 63, club: 'Bayern Munich',     height: '1m86', weight: '76kg', goals: 1, assists: 2, rating: '—',               isGK: false },
      { number: 10, name: 'J. Musiala',      pos: 'RM', posLabel: 'Tiền vệ công',           x: 76, y: 44, club: 'Bayern Munich',    height: '1m84', weight: '74kg', goals: 5, assists: 4, rating: '—',               isGK: false },
      { number: 21, name: 'İ. Gündoğan',     pos: 'AM', posLabel: 'Tiền vệ công',           x: 50, y: 40, club: 'Manchester City',  height: '1m80', weight: '80kg', goals: 3, assists: 3, rating: '—',               isGK: false },
      { number: 17, name: 'F. Wirtz',        pos: 'LM', posLabel: 'Tiền vệ công',           x: 24, y: 44, club: 'Bayer Leverkusen', height: '1m76', weight: '72kg', goals: 4, assists: 5, rating: '—',               isGK: false },
      { number: 7,  name: 'K. Havertz',      pos: 'ST', posLabel: 'Tiền đạo cắm',           x: 50, y: 24, club: 'Arsenal',          height: '1m93', weight: '83kg', goals: 6, assists: 2, rating: '3/5 không chiến', isGK: false },
    ]
  },

  /* =========================================================
     6. ANH — Sơ đồ 4-2-3-1
     ========================================================= */
  {
    id: 'england',
    name: 'Anh',
    flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    formation: '4-2-3-1',
    players: [
      { number: 1,  name: 'J. Pickford',    pos: 'GK', posLabel: 'Thủ môn',               x: 50, y: 91, club: 'Everton',           height: '1m85', weight: '77kg', goals: 0,  assists: 0, rating: '—',           isGK: true  },
      { number: 2,  name: 'R. James',       pos: 'RB', posLabel: 'Hậu vệ phải',            x: 82, y: 76, club: 'Chelsea',          height: '1m82', weight: '82kg', goals: 1,  assists: 3, rating: '—',           isGK: false },
      { number: 5,  name: 'J. Stones',      pos: 'CB', posLabel: 'Trung vệ',               x: 63, y: 79, club: 'Manchester City',  height: '1m88', weight: '72kg', goals: 2,  assists: 0, rating: '—',           isGK: false },
      { number: 6,  name: 'M. Guéhi',       pos: 'CB', posLabel: 'Trung vệ',               x: 37, y: 79, club: 'Crystal Palace',   height: '1m82', weight: '82kg', goals: 0,  assists: 0, rating: '—',           isGK: false },
      { number: 3,  name: 'D. Burn',        pos: 'LB', posLabel: 'Hậu vệ trái',            x: 18, y: 76, club: 'Newcastle United', height: '1m98', weight: '87kg', goals: 1,  assists: 1, rating: '—',           isGK: false },
      { number: 4,  name: 'D. Rice',        pos: 'DM', posLabel: 'Tiền vệ trung tâm',      x: 63, y: 63, club: 'Arsenal',          height: '1m88', weight: '84kg', goals: 3,  assists: 2, rating: '—',           isGK: false },
      { number: 21, name: 'K. Mainoo',      pos: 'DM', posLabel: 'Tiền vệ trung tâm',      x: 37, y: 63, club: 'Manchester United',height: '1m75', weight: '71kg', goals: 1,  assists: 1, rating: '—',           isGK: false },
      { number: 7,  name: 'B. Saka',        pos: 'RM', posLabel: 'Tiền vệ phải',            x: 76, y: 44, club: 'Arsenal',          height: '1m78', weight: '72kg', goals: 5,  assists: 4, rating: '—',           isGK: false },
      { number: 10, name: 'J. Bellingham',  pos: 'AM', posLabel: 'Tiền vệ công',            x: 50, y: 40, club: 'Real Madrid',      height: '1m86', weight: '75kg', goals: 8,  assists: 4, rating: '3/4 qua người', isGK: false },
      { number: 11, name: 'A. Gordon',      pos: 'LM', posLabel: 'Tiền vệ trái',            x: 24, y: 44, club: 'Newcastle United', height: '1m83', weight: '77kg', goals: 3,  assists: 3, rating: '—',           isGK: false },
      { number: 9,  name: 'H. Kane',        pos: 'ST', posLabel: 'Tiền đạo cắm',            x: 50, y: 24, club: 'Bayern Munich',    height: '1m88', weight: '86kg', goals: 10, assists: 3, rating: '4/5 penalty', isGK: false },
    ]
  },

  /* =========================================================
     7. TÂY BAN NHA — Sơ đồ 4-3-3
     ========================================================= */
  {
    id: 'spain',
    name: 'Tây Ban Nha',
    flag: '🇪🇸',
    formation: '4-3-3',
    players: [
      { number: 23, name: 'U. Simón',       pos: 'GK', posLabel: 'Thủ môn',               x: 50, y: 91, club: 'Athletic Bilbao',   height: '1m90', weight: '88kg', goals: 0, assists: 0, rating: '—',             isGK: true  },
      { number: 2,  name: 'D. Carvajal',    pos: 'RB', posLabel: 'Hậu vệ phải',            x: 82, y: 74, club: 'Real Madrid',      height: '1m73', weight: '73kg', goals: 1, assists: 3, rating: '—',             isGK: false },
      { number: 3,  name: 'R. Le Normand',  pos: 'CB', posLabel: 'Trung vệ',               x: 62, y: 78, club: 'Atlético Madrid',  height: '1m87', weight: '81kg', goals: 1, assists: 0, rating: '—',             isGK: false },
      { number: 14, name: 'A. Laporte',     pos: 'CB', posLabel: 'Trung vệ',               x: 38, y: 78, club: 'Al Nassr',         height: '1m91', weight: '85kg', goals: 1, assists: 0, rating: '—',             isGK: false },
      { number: 24, name: 'M. Cucurella',   pos: 'LB', posLabel: 'Hậu vệ trái',            x: 18, y: 74, club: 'Chelsea',          height: '1m73', weight: '66kg', goals: 0, assists: 2, rating: '—',             isGK: false },
      { number: 16, name: 'Rodri',          pos: 'CM', posLabel: 'Tiền vệ phòng ngự',      x: 50, y: 56, club: 'Manchester City',  height: '1m90', weight: '82kg', goals: 4, assists: 2, rating: '—',             isGK: false },
      { number: 8,  name: 'F. Ruiz',        pos: 'CM', posLabel: 'Tiền vệ trung tâm',      x: 70, y: 51, club: 'PSG',             height: '1m89', weight: '73kg', goals: 2, assists: 3, rating: '—',             isGK: false },
      { number: 20, name: 'Pedri',          pos: 'CM', posLabel: 'Tiền vệ trung tâm',      x: 30, y: 51, club: 'Barcelona',       height: '1m74', weight: '60kg', goals: 2, assists: 4, rating: '—',             isGK: false },
      { number: 19, name: 'L. Yamal',       pos: 'RW', posLabel: 'Tiền đạo phải',          x: 80, y: 27, club: 'Barcelona',       height: '1m78', weight: '66kg', goals: 3, assists: 5, rating: '—',             isGK: false },
      { number: 7,  name: 'Á. Morata',      pos: 'CF', posLabel: 'Tiền đạo cắm',           x: 50, y: 21, club: 'AC Milan',        height: '1m89', weight: '85kg', goals: 7, assists: 1, rating: '1/2 trúng đích', isGK: false },
      { number: 17, name: 'N. Williams',    pos: 'LW', posLabel: 'Tiền đạo trái',          x: 20, y: 27, club: 'Athletic Bilbao', height: '1m81', weight: '67kg', goals: 2, assists: 4, rating: '—',             isGK: false },
    ]
  },

  /* =========================================================
     8. Ý — Sơ đồ 4-3-3
     ========================================================= */
  {
    id: 'italy',
    name: 'Ý',
    flag: '🇮🇹',
    formation: '4-3-3',
    players: [
      { number: 1,  name: 'G. Donnarumma',  pos: 'GK', posLabel: 'Thủ môn',               x: 50, y: 91, club: 'PSG',              height: '1m96', weight: '90kg', goals: 0, assists: 0, rating: '—',               isGK: true  },
      { number: 2,  name: 'G. Di Lorenzo',  pos: 'RB', posLabel: 'Hậu vệ phải',            x: 82, y: 74, club: 'Napoli',          height: '1m83', weight: '83kg', goals: 1, assists: 2, rating: '—',               isGK: false },
      { number: 23, name: 'A. Bastoni',     pos: 'CB', posLabel: 'Trung vệ',               x: 62, y: 78, club: 'Inter Milan',     height: '1m90', weight: '75kg', goals: 2, assists: 1, rating: '—',               isGK: false },
      { number: 5,  name: 'R. Calafiori',   pos: 'CB', posLabel: 'Trung vệ',               x: 38, y: 78, club: 'Arsenal',         height: '1m88', weight: '86kg', goals: 0, assists: 1, rating: '—',               isGK: false },
      { number: 3,  name: 'F. Dimarco',     pos: 'LB', posLabel: 'Hậu vệ trái',            x: 18, y: 74, club: 'Inter Milan',     height: '1m75', weight: '73kg', goals: 2, assists: 4, rating: '—',               isGK: false },
      { number: 18, name: 'N. Barella',     pos: 'CM', posLabel: 'Tiền vệ trung tâm',      x: 70, y: 52, club: 'Inter Milan',     height: '1m75', weight: '68kg', goals: 4, assists: 3, rating: '—',               isGK: false },
      { number: 8,  name: 'S. Tonali',      pos: 'CM', posLabel: 'Tiền vệ trung tâm',      x: 50, y: 56, club: 'Newcastle United',height: '1m81', weight: '79kg', goals: 1, assists: 2, rating: '—',               isGK: false },
      { number: 16, name: 'D. Frattesi',    pos: 'CM', posLabel: 'Tiền vệ trung tâm',      x: 30, y: 52, club: 'Inter Milan',     height: '1m84', weight: '74kg', goals: 3, assists: 1, rating: '—',               isGK: false },
      { number: 14, name: 'F. Chiesa',      pos: 'RW', posLabel: 'Tiền đạo phải',          x: 80, y: 27, club: 'Liverpool',       height: '1m75', weight: '70kg', goals: 4, assists: 3, rating: '—',               isGK: false },
      { number: 9,  name: 'M. Retegui',     pos: 'CF', posLabel: 'Tiền đạo cắm',           x: 50, y: 21, club: 'Atalanta',        height: '1m86', weight: '81kg', goals: 6, assists: 2, rating: '2/3 không chiến', isGK: false },
      { number: 10, name: 'L. Pellegrini',  pos: 'LW', posLabel: 'Tiền đạo trái',          x: 20, y: 27, club: 'AS Roma',         height: '1m86', weight: '77kg', goals: 3, assists: 4, rating: '—',               isGK: false },
    ]
  },

  /* =========================================================
     9. HÀ LAN — Sơ đồ 4-3-3
     ========================================================= */
  {
    id: 'netherlands',
    name: 'Hà Lan',
    flag: '🇳🇱',
    formation: '4-3-3',
    players: [
      { number: 1,  name: 'B. Verbruggen',  pos: 'GK', posLabel: 'Thủ môn',               x: 50, y: 91, club: 'Brighton',          height: '1m93', weight: '85kg', goals: 0, assists: 0, rating: '—',              isGK: true  },
      { number: 22, name: 'D. Dumfries',    pos: 'RB', posLabel: 'Hậu vệ phải',            x: 82, y: 74, club: 'Inter Milan',      height: '1m88', weight: '80kg', goals: 3, assists: 5, rating: '—',              isGK: false },
      { number: 6,  name: 'S. de Vrij',     pos: 'CB', posLabel: 'Trung vệ',               x: 62, y: 78, club: 'Inter Milan',      height: '1m89', weight: '78kg', goals: 1, assists: 0, rating: '—',              isGK: false },
      { number: 4,  name: 'V. van Dijk',    pos: 'CB', posLabel: 'Trung vệ',               x: 38, y: 78, club: 'Liverpool',        height: '1m95', weight: '92kg', goals: 2, assists: 1, rating: '—',              isGK: false },
      { number: 5,  name: 'N. Aké',         pos: 'LB', posLabel: 'Hậu vệ trái',            x: 18, y: 74, club: 'Manchester City', height: '1m80', weight: '71kg', goals: 1, assists: 2, rating: '—',              isGK: false },
      { number: 24, name: 'J. Schouten',    pos: 'CM', posLabel: 'Tiền vệ phòng ngự',      x: 50, y: 56, club: 'PSV',             height: '1m85', weight: '76kg', goals: 1, assists: 1, rating: '—',              isGK: false },
      { number: 14, name: 'T. Reijnders',   pos: 'CM', posLabel: 'Tiền vệ trung tâm',      x: 70, y: 51, club: 'AC Milan',        height: '1m85', weight: '73kg', goals: 2, assists: 2, rating: '—',              isGK: false },
      { number: 7,  name: 'X. Simons',      pos: 'CM', posLabel: 'Tiền vệ công',            x: 30, y: 51, club: 'RB Leipzig',      height: '1m79', weight: '68kg', goals: 3, assists: 4, rating: '—',              isGK: false },
      { number: 12, name: 'J. Frimpong',    pos: 'RW', posLabel: 'Tiền đạo phải',          x: 80, y: 27, club: 'Bayer Leverkusen',height: '1m71', weight: '63kg', goals: 4, assists: 6, rating: '—',              isGK: false },
      { number: 10, name: 'M. Depay',       pos: 'CF', posLabel: 'Tiền đạo cắm',           x: 50, y: 21, club: 'Corinthians',     height: '1m76', weight: '78kg', goals: 7, assists: 3, rating: '1/2 trúng đích', isGK: false },
      { number: 11, name: 'C. Gakpo',       pos: 'LW', posLabel: 'Tiền đạo trái',          x: 20, y: 27, club: 'Liverpool',        height: '1m93', weight: '76kg', goals: 6, assists: 3, rating: '—',              isGK: false },
    ]
  },

  /* =========================================================
     10. BỈ — Sơ đồ 4-2-3-1
     ========================================================= */
  {
    id: 'belgium',
    name: 'Bỉ',
    flag: '🇧🇪',
    formation: '4-2-3-1',
    players: [
      { number: 1,  name: 'K. Casteels',   pos: 'GK', posLabel: 'Thủ môn',               x: 50, y: 91, club: 'Al Qadsiah',        height: '1m97', weight: '86kg', goals: 0, assists: 0, rating: '—',              isGK: true  },
      { number: 21, name: 'T. Castagne',   pos: 'RB', posLabel: 'Hậu vệ phải',            x: 82, y: 76, club: 'Fulham',            height: '1m85', weight: '80kg', goals: 1, assists: 2, rating: '—',              isGK: false },
      { number: 4,  name: 'W. Faes',       pos: 'CB', posLabel: 'Trung vệ',               x: 63, y: 79, club: 'Leicester City',    height: '1m87', weight: '84kg', goals: 0, assists: 0, rating: '—',              isGK: false },
      { number: 2,  name: 'Z. Debast',     pos: 'CB', posLabel: 'Trung vệ',               x: 37, y: 79, club: 'Sporting CP',       height: '1m91', weight: '84kg', goals: 0, assists: 0, rating: '—',              isGK: false },
      { number: 3,  name: 'A. Theate',     pos: 'LB', posLabel: 'Hậu vệ trái',            x: 18, y: 76, club: 'Eintracht Frankfurt',height: '1m86', weight: '80kg', goals: 0, assists: 1, rating: '—',              isGK: false },
      { number: 24, name: 'A. Onana',      pos: 'DM', posLabel: 'Tiền vệ trung tâm',      x: 63, y: 63, club: 'Aston Villa',       height: '1m95', weight: '76kg', goals: 2, assists: 1, rating: '—',              isGK: false },
      { number: 8,  name: 'Y. Tielemans',  pos: 'DM', posLabel: 'Tiền vệ trung tâm',      x: 37, y: 63, club: 'Aston Villa',       height: '1m76', weight: '72kg', goals: 2, assists: 3, rating: '—',              isGK: false },
      { number: 22, name: 'J. Doku',       pos: 'RM', posLabel: 'Tiền vệ phải',            x: 76, y: 44, club: 'Manchester City',   height: '1m73', weight: '73kg', goals: 2, assists: 5, rating: '—',              isGK: false },
      { number: 7,  name: 'K. De Bruyne',  pos: 'AM', posLabel: 'Tiền vệ công',            x: 50, y: 40, club: 'Manchester City',   height: '1m81', weight: '68kg', goals: 5, assists: 9, rating: '4/5 chuyền',    isGK: false },
      { number: 11, name: 'L. Trossard',   pos: 'LM', posLabel: 'Tiền vệ trái',            x: 24, y: 44, club: 'Arsenal',           height: '1m72', weight: '61kg', goals: 4, assists: 2, rating: '—',              isGK: false },
      { number: 10, name: 'R. Lukaku',     pos: 'ST', posLabel: 'Tiền đạo cắm',            x: 50, y: 24, club: 'Napoli',            height: '1m91', weight: '94kg', goals: 9, assists: 2, rating: '1/3 chuyển hóa', isGK: false },
    ]
  },

];

/* ==========================================================================
   BIẾN TRẠNG THÁI TOÀN CỤC
   ========================================================================== */
let currentTeamId = TEAMS_DATA[0].id; // Mặc định: Argentina

/* ==========================================================================
   RENDER TEAM SELECTOR BAR — Render 10 nút đội tuyển
   ========================================================================== */
function renderTeamSelector() {
  const $grid = $('#teamSelectorGrid');
  $grid.empty();

  TEAMS_DATA.forEach(function (team) {
    const isActive = team.id === currentTeamId ? 'active' : '';
    const $btn = $(`
      <button class="team-btn ${isActive}"
              data-team="${team.id}"
              role="tab"
              aria-selected="${team.id === currentTeamId}"
              aria-label="Chọn đội ${team.name}">
        <span class="team-btn-flag">${team.flag}</span>
        <span class="team-btn-name">${team.name}</span>
        <span class="team-btn-formation">${team.formation}</span>
      </button>
    `);
    $grid.append($btn);
  });

  // Sự kiện click đội tuyển
  $grid.on('click', '.team-btn', function () {
    currentTeamId = $(this).data('team');

    // Cập nhật trạng thái active
    $('.team-btn').removeClass('active').attr('aria-selected', 'false');
    $(this).addClass('active').attr('aria-selected', 'true');

    // Ẩn tooltip
    hideTooltip();

    // Vẽ lại sân với animation mờ dần
    const teamData = TEAMS_DATA.find(t => t.id === currentTeamId);
    if (teamData) {
      const $pitch = $('#tacticalPitch');
      $pitch.css('opacity', 0); // Fade out

      setTimeout(function () {
        renderPitch(teamData);
        renderSquadList(teamData);
        $pitch.css({ opacity: 1, transition: 'opacity 400ms ease' }); // Fade in
      }, 180);
    }
  });
}

/* ==========================================================================
   RENDER TACTICAL PITCH — Vẽ sơ đồ 11 cầu thủ
   ========================================================================== */
function renderPitch(teamData) {
  const $playersLayer = $('#playersLayer');
  $playersLayer.empty(); // Xóa sơ đồ cũ

  // Cập nhật tiêu đề
  $('#pitchFormationBadge').text(teamData.formation);
  $('#pitchTeamName').text(teamData.name);

  // Vòng lặp tạo từng cầu thủ
  teamData.players.forEach(function (player) {
    const gkClass = player.isGK ? 'goalkeeper' : '';

    const $dot = $(`
      <div class="player-dot ${gkClass}"
           style="left: ${player.x}%; top: ${player.y}%;"
           data-player-id="${player.number}"
           role="button"
           tabindex="0"
           aria-label="${player.number} ${player.name} - ${player.posLabel}">
        <div class="player-circle">${player.number}</div>
        <span class="player-name-label">${getShortName(player.name)}</span>
      </div>
    `);

    // Gắn sự kiện hover bằng jQuery
    $dot.on('mouseenter', function (e) {
      populateTooltip(player);
      positionAndShowTooltip($(this));
    });

    $dot.on('mouseleave', function () {
      // Ẩn tooltip sau 1 khoảnh khắc nhỏ để tránh flicker
      setTimeout(hideTooltip, 80);
    });

    // Hỗ trợ keyboard
    $dot.on('focus', function () {
      populateTooltip(player);
      positionAndShowTooltip($(this));
    });
    $dot.on('blur', function () {
      setTimeout(hideTooltip, 150);
    });

    // Khi hover row trong squad list → highlight dot trên sân
    $dot.attr('data-number', player.number);

    $playersLayer.append($dot);
  });
}

/* ==========================================================================
   RENDER SQUAD LIST — Danh sách 11 người ở cột phải
   ========================================================================== */
function renderSquadList(teamData) {
  const $list = $('#lineupList');
  $list.empty();

  // Nhóm theo vị trí để hiển thị đẹp hơn
  const posOrder = ['GK', 'RB', 'CB', 'LCB', 'RCB', 'LB', 'DM', 'CM', 'RM', 'LM', 'AM', 'RWB', 'LWB', 'RW', 'LW', 'ST', 'CF', 'SS'];

  // Sắp xếp theo thứ tự vị trí
  const sorted = [...teamData.players].sort((a, b) => {
    return posOrder.indexOf(a.pos) - posOrder.indexOf(b.pos);
  });

  sorted.forEach(function (player) {
    // Xác định màu badge
    let badgeClass = 'att';
    if (player.isGK) badgeClass = 'gk';
    else if (['RB','CB','LCB','RCB','LB'].includes(player.pos)) badgeClass = 'def';
    else if (['DM','CM','RM','LM','AM','RWB','LWB'].includes(player.pos)) badgeClass = 'mid';

    const $row = $(`
      <div class="squad-row" data-number="${player.number}">
        <span class="squad-row-number">${player.number}</span>
        <div class="squad-row-info">
          <div class="squad-row-name">${player.name}</div>
          <div class="squad-row-pos">${player.posLabel}</div>
        </div>
        <span class="squad-row-badge ${badgeClass}">${player.pos}</span>
      </div>
    `);

    // Hover row → highlight cầu thủ trên sân
    $row.on('mouseenter', function () {
      const num = $(this).data('number');
      $(`.player-dot[data-number="${num}"]`).find('.player-circle').css({
        'box-shadow': '0 4px 16px rgba(0,0,0,0.7), 0 0 0 6px rgba(250, 204, 21, 0.55)',
        'transform': 'scale(1.3)'
      });
      $(this).addClass('highlighted');
    });

    $row.on('mouseleave', function () {
      const num = $(this).data('number');
      $(`.player-dot[data-number="${num}"]`).find('.player-circle').css({
        'box-shadow': '',
        'transform': ''
      });
      $(this).removeClass('highlighted');
    });

    $list.append($row);
  });
}

/* ==========================================================================
   TOOLTIP HELPERS
   ========================================================================== */

/** Điền dữ liệu cầu thủ vào tooltip */
function populateTooltip(player) {
  $('#ttNumber').text(player.number);
  $('#ttName').text(player.name);
  $('#ttClub').text(player.club);
  $('#ttPosition').text(player.posLabel);
  $('#ttHeight').text(player.height);
  $('#ttWeight').text(player.weight);
  $('#ttGoals').text(player.goals);
  $('#ttAssists').text(player.assists);
  $('#ttRating').text(player.rating);
}

/** Định vị tooltip bên cạnh chấm cầu thủ và hiện ra */
function positionAndShowTooltip($dot) {
  const $tooltip = $('#playerTooltip');
  const $pitch = $('#tacticalPitch');

  const pitchOffset = $pitch.offset();
  const dotOffset = $dot.offset();

  // Tọa độ tương đối trong .pitch-wrap
  const $pitchWrap = $('.pitch-wrap');
  const wrapOffset = $pitchWrap.offset();

  const dotLeft = dotOffset.left - wrapOffset.left;
  const dotTop  = dotOffset.top - wrapOffset.top;

  const tooltipW = 230;
  const tooltipH = 200; // Ước tính
  const wrapW = $pitchWrap.width();

  let left = dotLeft + 24; // Mặc định hiện bên phải
  let top  = dotTop - tooltipH / 2;

  // Nếu bên phải không đủ chỗ → hiện bên trái
  if (left + tooltipW > wrapW - 10) {
    left = dotLeft - tooltipW - 12;
  }

  // Giới hạn không ra ngoài trên/dưới
  if (top < 0) top = 5;

  $tooltip.css({ left: left + 'px', top: top + 'px' });
  $tooltip.addClass('visible').show();
}

/** Ẩn tooltip */
function hideTooltip() {
  const $tooltip = $('#playerTooltip');
  $tooltip.removeClass('visible');
  // Sau transition ẩn hẳn
  setTimeout(function () {
    if (!$tooltip.hasClass('visible')) $tooltip.hide();
  }, 220);
}

/* ==========================================================================
   UTILITY — Rút gọn tên cầu thủ cho label trên sân
   ========================================================================== */
function getShortName(fullName) {
  const parts = fullName.trim().split(' ');
  if (parts.length === 1) return fullName;
  // Lấy phần cuối tên (họ) — thường là phần nhận biết được nhất
  return parts[parts.length - 1];
}

/* ==========================================================================
   KHỞI TẠO KHI DOM SẴN SÀNG
   ========================================================================== */
$(document).ready(function () {

  // 1. Render thanh chọn đội
  renderTeamSelector();

  // 2. Render sân và squad list cho đội mặc định
  const defaultTeam = TEAMS_DATA.find(t => t.id === currentTeamId) || TEAMS_DATA[0];
  renderPitch(defaultTeam);
  renderSquadList(defaultTeam);

  // 3. Đảm bảo tooltip ẩn khi di chuột ra ngoài sân
  $('#tacticalPitch').on('mouseleave', function () {
    setTimeout(hideTooltip, 150);
  });

});
