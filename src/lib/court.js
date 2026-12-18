// 場地尺寸與發球規則。單位都是公尺。
// 俯視座標：網子在 y = 0，自己在下方（y > 0），對手在上方（y < 0）。
// 畫面的左右就是自己面向網子時的左右。
export const COURT = {
  length: 13.4,
  width: 6.1,
  singlesWidth: 5.18,
  shortService: 1.98, // 網子到前發球線
  doublesLongInset: 0.76, // 底線到雙打後發球線
  line: 0.04,
  netCenter: 1.524,
  netPost: 1.55,
}
export const HALF = COURT.length / 2

// 分數是雙數站右邊，單數站左邊
export const sideForScore = (score) => (score % 2 === 0 ? 'right' : 'left')

// 發球區最遠到哪裡（離網子的距離）
export const longService = (mode) => (mode === 'doubles' ? HALF - COURT.doublesLongInset : HALF)

// side 是「站在那一邊的人自己的左右」，所以對角線的兩格 side 相同：
// 從自己的右邊發球，要發到對手的右邊。
export function serviceBox(end, side, mode = 'singles') {
  const w = (mode === 'doubles' ? COURT.width : COURT.singlesWidth) / 2
  const far = longService(mode)
  const h = far - COURT.shortService
  const onScreenRight = (end === 'near') === (side === 'right')
  return {
    x: onScreenRight ? 0 : -w,
    y: end === 'near' ? COURT.shortService : -far,
    w,
    h,
  }
}

export const boxCenter = (b) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 })
