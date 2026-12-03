import { useEffect, useMemo, useState } from 'react';
import { Calculator, Clock, Gift, Info, RotateCcw, Search, Sparkles, ZoomIn } from 'lucide-react';
import {
  CUU_U_IMAGES,
  DOI_QUYET_RANKS,
  EV_SINH_NHAT_IMAGES,
  HOAN_TU_KIM_TIEU_DATA,
  KIM_TUONG_RANK_REWARDS,
  LAM_LANG_EVENTS,
  LAM_NGUYET_DOAN_VIEN,
  LAM_NGUYET_NAP_MOC,
  LAM_NGUYET_THINH_YEN,
  MANH_HA_HOAN_TRA,
  MANH_HA_SAT_CANH,
  QUA_TUYEN_DUYEN_MILESTONES,
  THA_CAU_IMAGES,
} from '../data/gameData';
import type { LightboxImage } from './Lightbox';

export type EventTabKey =
  | 'hoan-tu'
  | 'lam-nguyet'
  | 'lam-lang'
  | 'kim-tuong'
  | 'doi-quyet'
  | 'tich-xa'
  | 'ho-du'
  | 'manh-ha'
  | 'con-lon'
  | 'chieu-tai'
  | 'that-tich'
  | 'tha-cau'
  | 'sinh-nhat'
  | 'cuu-u';

interface EventCalculatorsProps {
  selectedEvent: EventTabKey;
  onSelectEvent: (key: EventTabKey) => void;
  onOpenImage: (images: LightboxImage[], index: number) => void;
}

const HO_DU_MILESTONES = [
  { moc: 200, qua: '5 Hoa đăng', d: 25 },
  { moc: 500, qua: '5 Liên hoa', d: 50 },
  { moc: 900, qua: '5 Liên hoa', d: 50 },
  { moc: 1400, qua: '5 Uyên ương', d: 75 },
  { moc: 1900, qua: '5 Uyên ương', d: 75 },
  { moc: 2500, qua: '5 Lý ảnh', d: 100 },
  { moc: 3100, qua: '5 Lý ảnh', d: 100 },
  { moc: 3900, qua: '5 Du long', d: 200 },
  { moc: 4700, qua: '5 Du long', d: 200 },
  { moc: 5500, qua: '5 Du long', d: 200 },
  { moc: 6300, qua: '5 Du long', d: 200 },
  { moc: 7100, qua: '5 Du long', d: 200 },
];

const EVENT_TABS: { id: EventTabKey; label: string }[] = [
  { id: 'hoan-tu', label: 'Hoan Tụ Kim Tiêu' },
  { id: 'lam-nguyet', label: 'Lãm Nguyệt' },
  { id: 'lam-lang', label: 'Lâm Lang Tiên Các' },
  { id: 'kim-tuong', label: 'Kim Tướng' },
  { id: 'doi-quyet', label: 'Đối Quyết Đỉnh Cao' },
  { id: 'tich-xa', label: 'Quà Tuyên Duyên (Tích Xả)' },
  { id: 'ho-du', label: 'Hồ Du Tân Viên' },
  { id: 'manh-ha', label: 'Mạnh Hạ Hoan Ca' },
  { id: 'con-lon', label: 'Côn Lôn Tiên Cảnh' },
  { id: 'chieu-tai', label: 'Chiêu Tài' },
  { id: 'that-tich', label: 'Thất Tịch' },
  { id: 'tha-cau', label: 'Thả Câu Linh Xuyên' },
  { id: 'sinh-nhat', label: 'Ev Sinh Nhật' },
  { id: 'cuu-u', label: 'Cửu U (11 ảnh)' },
];

export function EventCalculators({
  selectedEvent,
  onSelectEvent,
  onOpenImage,
}: EventCalculatorsProps) {
  const htConfig = HOAN_TU_KIM_TIEU_DATA;

  // Hoan Tu Kim Tieu state
  const [htIncludeFree, setHtIncludeFree] = useState(true);
  const [htInclude98, setHtInclude98] = useState(false);
  const [htIncludeQua5Ngay, setHtIncludeQua5Ngay] = useState(false);
  const [htIncludeCaNhan, setHtIncludeCaNhan] = useState(true);
  const [htIncludeTongMon, setHtIncludeTongMon] = useState(true);
  const [htDauDoQty, setHtDauDoQty] = useState(0);
  const [htMeQty, setHtMeQty] = useState(0);
  const [htPacks, setHtPacks] = useState(() =>
    htConfig.baoThiPacks.map((p) => ({
      lb: p.lb,
      tickets: p.tickets,
      maxQty: p.maxQty,
      qty: 0,
    }))
  );
  // Lam Nguyet state
  const [lnPacks, setLnPacks] = useState<
    { lb: number; maxQty?: number; tickets: number; qty: number }[]
  >([
    { lb: 6, maxQty: 1, tickets: 4, qty: 0 },
    { lb: 30, maxQty: 2, tickets: 18, qty: 0 },
    { lb: 98, maxQty: 2, tickets: 50, qty: 0 },
    { lb: 198, maxQty: 3, tickets: 100, qty: 0 },
    { lb: 328, maxQty: 3, tickets: 160, qty: 0 },
    { lb: 648, tickets: 300, qty: 0 },
  ]);
  const [lnQuaDoanVienQty, setLnQuaDoanVienQty] = useState(0); // 4 ve / 6 lb, max 4 ngay
  const [lnNapMocIdx, setLnNapMocIdx] = useState(-1); // -1 = chua dat, 0..5 = 100..3000lb (co che rieng)
  const LN_EVENT_DAYS = 4;
  const [lnDailyFree, setLnDailyFree] = useState(true); // 5 ve/ngay
  const [lnDailyBatGioi, setLnDailyBatGioi] = useState(true); // 10 ve/ngay
  const [lnDailyQuest, setLnDailyQuest] = useState(true); // 15 ve??/ngay
  const [lnThinhYenIdx, setLnThinhYenIdx] = useState(-1); // -1 = chua dat, 0..4 = Luc..Do
  const [lnDoanVienIdx, setLnDoanVienIdx] = useState(-1); // -1 = chua dat, 0..4 = 5000..20000

  // Lam Lang state
  const [llSearch, setLlSearch] = useState('');
  const [llEventIdx, setLlEventIdx] = useState(0);

  // Doi Quyet state (30 days = 15 rounds of 2 days, 15 matches/day)
  const [dqCurrentPts, setDqCurrentPts] = useState(0);
  const [dqCurrentRound, setDqCurrentRound] = useState(1);
  const [dqStartRankIdx, setDqStartRankIdx] = useState(0);
  const [dqMatchesPerDay, setDqMatchesPerDay] = useState(15);
  const [dqWinRate, setDqWinRate] = useState(50);
  const [dqRoundActions, setDqRoundActions] = useState<('up' | 'stay' | 'down')[]>(() =>
    Array.from({ length: 15 }, (_, i) => (i < 12 ? 'up' : 'stay'))
  );

  // Kim Tuong state
  const [kimFree, setKimFree] = useState(true);
  const [kimDanh, setKimDanh] = useState(true);
  const [kimCotTruyen, setKimCotTruyen] = useState(true);
  const [kimPacks, setKimPacks] = useState<
    { label: string; lb: number; tickets: number; maxQty?: number; qty: number }[]
  >([
    { label: 'Gói 6 Lục Bảo', lb: 6, tickets: 1, maxQty: 1, qty: 0 },
    { label: 'Gói 30 Lục Bảo', lb: 30, tickets: 4, maxQty: 1, qty: 0 },
    { label: 'Gói 98 Lục Bảo', lb: 98, tickets: 8, maxQty: 1, qty: 0 },
    { label: 'Gói 198 Lục Bảo', lb: 198, tickets: 15, maxQty: 2, qty: 0 },
    { label: 'Gói 328 Lục Bảo', lb: 328, tickets: 22, maxQty: 3, qty: 0 },
    { label: 'Gói 648 Lục Bảo', lb: 648, tickets: 40, qty: 0 },
  ]);

  // Tich Xa state
  const [tichXa, setTichXa] = useState([
    { name: 'Thiên Giác Hoàn', pts: 10, cur: 0, maxPts: 1000 },
    { name: 'Ngự Thú Tiên Sách', pts: 20, cur: 0, maxPts: 2000 },
    { name: 'Lưới Bắt Ma', pts: 10, cur: 0, maxPts: 2000 },
    { name: 'Hoán Linh Bút', pts: 60, cur: 0, maxPts: 6000 },
    { name: 'Thiên Cơ Bàn', pts: 40, cur: 0, maxPts: 6000 },
    { name: 'Hoán Kỵ Tiên Linh', pts: 200, cur: 0, maxPts: 0 },
  ]);

  // Ho Du Tan Vien state
  const [hoDuItems, setHoDuItems] = useState([
    { name: 'Hoa đăng', pts: 5, qty: 0 },
    { name: 'Liên hoa', pts: 10, qty: 0 },
    { name: 'Uyên ương', pts: 15, qty: 0 },
    { name: 'Lý ảnh (Cá)', pts: 20, qty: 0 },
    { name: 'Du long (Long)', pts: 40, qty: 0 },
  ]);
  const [hoDuPacks, setHoDuPacks] = useState<
    { label: string; perPack: number; maxQty?: number; qty: number; lb: number; ptsEach: number }[]
  >([
    { label: 'Gói 6 lb (3 Lý ảnh)', perPack: 3, maxQty: 1, qty: 0, lb: 6, ptsEach: 20 },
    { label: 'Gói 30 lb (9 Lý ảnh)', perPack: 9, maxQty: 2, qty: 0, lb: 30, ptsEach: 20 },
    { label: 'Gói 98 lb (15 Lý ảnh)', perPack: 15, maxQty: 2, qty: 0, lb: 98, ptsEach: 20 },
    { label: 'Gói 198 lb (15 Du long)', perPack: 15, maxQty: 3, qty: 0, lb: 198, ptsEach: 40 },
    { label: 'Gói 328 lb (25 Du long)', perPack: 25, maxQty: 3, qty: 0, lb: 328, ptsEach: 40 },
    { label: 'Gói 648 lb (35 Du long)', perPack: 35, qty: 0, lb: 648, ptsEach: 40 },
  ]);

  // Manh Ha Hoan Ca state
  const [mhPacks, setMhPacks] = useState<
    { lb: number; maxQty?: number; cam: number; vang: number; qty: number }[]
  >([
    { lb: 6, maxQty: 1, cam: 1, vang: 0, qty: 0 },
    { lb: 30, maxQty: 3, cam: 3, vang: 0, qty: 0 },
    { lb: 98, maxQty: 3, cam: 0, vang: 2, qty: 0 },
    { lb: 198, maxQty: 4, cam: 0, vang: 4, qty: 0 },
    { lb: 328, maxQty: 4, cam: 0, vang: 6, qty: 0 },
    { lb: 648, cam: 0, vang: 11, qty: 0 },
  ]);
  const [mhXuCo, setMhXuCo] = useState(0);
  const [mhMocHoanTra, setMhMocHoanTra] = useState(0);
  const [mhMocSatCanh, setMhMocSatCanh] = useState(0);

  // Auto-select highest Moc Hoan Tra <= total shop Luc Bao when mhPacks changes
  useEffect(() => {
    const shopLb = mhPacks.reduce((s, p) => s + p.qty * p.lb, 0);
    let matchedMoc = 0;
    for (const r of MANH_HA_HOAN_TRA) {
      if (r.moc <= shopLb) matchedMoc = r.moc;
    }
    setMhMocHoanTra(matchedMoc);
  }, [mhPacks]);

  // Con Lon state
  const [conLon, setConLon] = useState([
    { name: 'U Lan', need: 0, cur: 0, rate: 0 },
    { name: 'Thần Mộc', need: 0, cur: 0, rate: 0 },
    { name: 'Long Nham', need: 0, cur: 0, rate: 0 },
  ]);

  // Chieu Tai state
  const [ctItems, setCtItems] = useState([
    { name: 'Trâu tím', qty: 0, pts: 3 },
    { name: 'Hổ cam', qty: 0, pts: 10 },
    { name: 'Sư cam', qty: 0, pts: 10 },
  ]);

  // That Tich state
  const [ttTim, setTtTim] = useState(0);
  const [ttCam, setTtCam] = useState(0);

  // Ev Sinh Nhat state
  const [snGhepTranh, setSnGhepTranh] = useState(true);
  const [snBatGioi, setSnBatGioi] = useState(true);
  const [snFreeShop, setSnFreeShop] = useState(true);
  const [snPassFree, setSnPassFree] = useState(true);
  const [snPass328, setSnPass328] = useState(false);
  const [snCaChep, setSnCaChep] = useState(false);
  const [snPacks, setSnPacks] = useState([
    { lb: 30, qty: 0, maxQty: 1, tran: 5 },
    { lb: 98, qty: 0, maxQty: 2, tran: 10 },
    { lb: 198, qty: 0, maxQty: 2, tran: 15 },
    { lb: 328, qty: 0, maxQty: 3, tran: 20 },
    { lb: 648, qty: 0, maxQty: 2, tran: 35 },
  ]);

  const htTotals = useMemo(() => {
    const anhDangLb = htInclude98 ? htConfig.anhDang.pack98Lb : 0;
    const anhDangTickets =
      (htIncludeFree ? htConfig.anhDang.freeTickets : 0) +
      (htInclude98 ? htConfig.anhDang.pack98Tickets : 0);
    const quaLb = htIncludeQua5Ngay ? htConfig.quaKimTieu.totalLb : 0;
    const quaTickets = htIncludeQua5Ngay
      ? htConfig.quaKimTieu.daysTickets + htConfig.quaKimTieu.bonus5DaysTickets
      : 0;
    const dauDo = htIncludeQua5Ngay ? htConfig.quaKimTieu.dauDo : 0;
    const tamViTickets =
      (htIncludeCaNhan ? htConfig.tamVi.caNhanTickets : 0) +
      (htIncludeTongMon ? htConfig.tamVi.tongMonTickets : 0);
    const tamViManh = (htIncludeCaNhan ? 15 : 0) + (htIncludeTongMon ? 25 : 0);
    const nauDauDoTickets = htDauDoQty * 2;
    const nauDauDoManh = htDauDoQty;
    const nauMeTickets = htMeQty;
    const nauTickets = nauDauDoTickets + nauMeTickets;
    const baoThi = htPacks.reduce(
      (acc, p) => ({ lb: acc.lb + p.lb * p.qty, tickets: acc.tickets + p.tickets * p.qty }),
      { lb: 0, tickets: 0 }
    );
    return {
      anhDangLb,
      anhDangTickets,
      quaLb,
      quaTickets,
      dauDo,
      tamViTickets,
      tamViManh,
      nauDauDoTickets,
      nauDauDoManh,
      nauMeTickets,
      nauTickets,
      baoThiLb: baoThi.lb,
      baoThiTickets: baoThi.tickets,
      totalLb: anhDangLb + quaLb + baoThi.lb,
      totalTickets: anhDangTickets + quaTickets + tamViTickets + nauTickets + baoThi.tickets,
      totalManhKim: tamViManh + nauDauDoManh,
    };
  }, [
    htIncludeFree,
    htInclude98,
    htIncludeQua5Ngay,
    htIncludeCaNhan,
    htIncludeTongMon,
    htDauDoQty,
    htMeQty,
    htPacks,
    htConfig,
  ]);

  const lnTotals = useMemo(() => {
    const shop = lnPacks.reduce(
      (acc, p) => ({ lb: acc.lb + p.lb * p.qty, tickets: acc.tickets + p.tickets * p.qty }),
      { lb: 0, tickets: 0 }
    );
    const quaDvLb = lnQuaDoanVienQty * 6;
    const quaDvTickets = lnQuaDoanVienQty * 4;
    const totalLb = shop.lb + quaDvLb;

    const napMocTickets =
      lnNapMocIdx >= 0
        ? LAM_NGUYET_NAP_MOC.slice(0, lnNapMocIdx + 1).reduce((s, m) => s + m.tickets, 0)
        : 0;
    const thinhYenTickets =
      lnThinhYenIdx >= 0 ? LAM_NGUYET_THINH_YEN[lnThinhYenIdx].tickets : 0;
    const doanVienTickets =
      lnDoanVienIdx >= 0
        ? LAM_NGUYET_DOAN_VIEN.slice(0, lnDoanVienIdx + 1).reduce((s, d) => s + d.tickets, 0)
        : 0;
    const dailyTickets =
      LN_EVENT_DAYS *
      ((lnDailyFree ? 5 : 0) + (lnDailyBatGioi ? 10 : 0) + (lnDailyQuest ? 15 : 0));

    return {
      shopLb: shop.lb,
      shopTickets: shop.tickets,
      quaDvLb,
      quaDvTickets,
      totalLb,
      napMocTickets,
      thinhYenTickets,
      doanVienTickets,
      dailyTickets,
      totalTickets:
        shop.tickets +
        quaDvTickets +
        napMocTickets +
        thinhYenTickets +
        doanVienTickets +
        dailyTickets,
    };
  }, [
    lnPacks,
    lnQuaDoanVienQty,
    lnNapMocIdx,
    lnDailyFree,
    lnDailyBatGioi,
    lnDailyQuest,
    lnThinhYenIdx,
    lnDoanVienIdx,
  ]);

  // Computations
  const activeLL = LAM_LANG_EVENTS[llEventIdx] ?? LAM_LANG_EVENTS[0];
  const filteredFloors = useMemo(() => {
    const q = llSearch.trim().toLowerCase();
    if (!q) return activeLL.floors;
    return activeLL.floors.filter(
      (f) =>
        f.floor.toLowerCase().includes(q) ||
        f.item1.toLowerCase().includes(q) ||
        f.item2.toLowerCase().includes(q) ||
        f.item3.toLowerCase().includes(q)
    );
  }, [activeLL, llSearch]);

  const dqSim = useMemo(() => {
    const maxIdx = DOI_QUYET_RANKS.length - 1;
    let curIdx = dqStartRankIdx;
    // Mark current rank and all lower ranks as already claimed
    const claimedRanks = new Set<number>();
    for (let k = 0; k <= dqStartRankIdx; k++) claimedRanks.add(k);

    // Only include initial Lục 1 bonus if starting fresh at Round 1 with 0 points
    let totalRankBonus = dqCurrentRound === 1 && dqStartRankIdx === 0 && dqCurrentPts === 0
      ? DOI_QUYET_RANKS[0].points
      : 0;
    let totalRoundEnd = 0;
    let peakIdx = dqStartRankIdx;

    const startRoundIdx = Math.max(0, Math.min(14, dqCurrentRound - 1));
    const remainingRoundCount = 15 - startRoundIdx;
    const rounds = dqRoundActions.slice(startRoundIdx).map((action, offset) => {
      const roundNum = startRoundIdx + offset + 1;
      const startIdx = curIdx;
      const roundEndPts = DOI_QUYET_RANKS[startIdx].seasonReward;
      totalRoundEnd += roundEndPts;

      let nextIdx = startIdx;
      if (action === 'up') nextIdx = Math.min(maxIdx, startIdx + 1);
      else if (action === 'down') nextIdx = Math.max(0, startIdx - 1);

      let rankUpPts = 0;
      if (action === 'up' && nextIdx > startIdx && !claimedRanks.has(nextIdx)) {
        claimedRanks.add(nextIdx);
        rankUpPts = DOI_QUYET_RANKS[nextIdx].points;
        totalRankBonus += rankUpPts;
      }

      if (nextIdx > peakIdx) peakIdx = nextIdx;
      curIdx = nextIdx;

      return {
        round: roundNum,
        actionIdx: startRoundIdx + offset,
        action,
        fromRank: DOI_QUYET_RANKS[startIdx].rank,
        toRank: DOI_QUYET_RANKS[nextIdx].rank,
        roundEndPts,
        rankUpPts,
      };
    });

    const remainingDays = remainingRoundCount * 2;
    const totalMatches = dqMatchesPerDay * remainingDays;
    const avgPtsPerMatch = (20 * dqWinRate + 15 * (100 - dqWinRate)) / 100;
    const totalMatchPts = Math.round(totalMatches * avgPtsPerMatch);

    return {
      rounds,
      remainingRoundCount,
      remainingDays,
      claimedRanks,
      peakRank: DOI_QUYET_RANKS[peakIdx].rank,
      finalRank: DOI_QUYET_RANKS[curIdx].rank,
      totalMatches,
      totalMatchPts,
      totalRankBonus,
      totalRoundEnd,
      grandTotal: dqCurrentPts + totalMatchPts + totalRankBonus + totalRoundEnd,
    };
  }, [dqCurrentPts, dqCurrentRound, dqStartRankIdx, dqMatchesPerDay, dqWinRate, dqRoundActions]);

  const kimTotals = useMemo(() => {
    const packTotals = kimPacks.reduce(
      (acc, p) => ({ lb: acc.lb + p.lb * p.qty, tickets: acc.tickets + p.tickets * p.qty }),
      { lb: 0, tickets: 0 }
    );
    const freeTickets = (kimFree ? 13 : 0) + (kimDanh ? 15 : 0) + (kimCotTruyen ? 20 : 0);
    return {
      lb: packTotals.lb,
      packTickets: packTotals.tickets,
      freeTickets,
      tickets: packTotals.tickets + freeTickets,
    };
  }, [kimPacks, kimFree, kimDanh, kimCotTruyen]);

  const tichXaTotal = useMemo(() => tichXa.reduce((s, item) => s + item.pts * item.cur, 0), [tichXa]);
  const hoDuItemTotal = useMemo(() => hoDuItems.reduce((s, i) => s + i.pts * i.qty, 0), [hoDuItems]);
  const hoDuWithMilestones = useMemo(() => {
    let total = hoDuItemTotal;
    let bonus = 0;
    const claimed = new Set<number>();
    let changed = true;
    while (changed) {
      changed = false;
      for (const m of HO_DU_MILESTONES) {
        if (!claimed.has(m.moc) && total >= m.moc) {
          claimed.add(m.moc);
          bonus += m.d;
          total += m.d;
          changed = true;
        }
      }
    }
    return { bonus, total, claimed };
  }, [hoDuItemTotal]);
  const hoDuPackSummary = useMemo(
    () =>
      hoDuPacks.reduce(
        (acc, p) => ({ lb: acc.lb + p.lb * p.qty, pts: acc.pts + p.perPack * p.qty * p.ptsEach }),
        { lb: 0, pts: 0 }
      ),
    [hoDuPacks]
  );

  const mhSummary = useMemo(() => {
    const shopPts = mhPacks.reduce((s, p) => (p.cam > 0 ? s + p.qty * 50 : s + p.qty * 150 * p.vang), 0);
    const shopLb = mhPacks.reduce((s, p) => s + p.qty * p.lb, 0);
    const htRow = MANH_HA_HOAN_TRA.find((r) => r.moc === mhMocHoanTra);
    const htXu = htRow ? htRow.xuPhuongLuu : 0;
    const scRows = MANH_HA_SAT_CANH.filter((r) => r.moc <= mhMocSatCanh);
    const scXu = scRows.reduce((s, r) => s + r.hat, 0) * 50;
    const scLb = scRows.filter((r) => r.donVi === 'Lục bảo').reduce((s, r) => s + r.gia, 0);
    return { shopPts, shopLb, scLb, htXu, scXu, totalXu: mhXuCo + shopPts + htXu + scXu, totalLb: shopLb + scLb };
  }, [mhPacks, mhXuCo, mhMocHoanTra, mhMocSatCanh]);

  const ctTotal = useMemo(() => ctItems.reduce((s, i) => s + i.qty * i.pts, 0), [ctItems]);
  const snSummary = useMemo(() => {
    const shop = snPacks.reduce(
      (acc, p) => ({ lb: acc.lb + p.lb * p.qty, tran: acc.tran + p.tran * p.qty }),
      { lb: 0, tran: 0 }
    );
    const freeTran =
      (snGhepTranh ? 11 : 0) +
      (snBatGioi ? 24 : 0) +
      (snFreeShop ? 8 : 0) +
      (snPassFree ? 27 : 0);
    const extraLb = (snPass328 ? 328 : 0) + (snCaChep ? 48 : 0);
    const extraTran = (snPass328 ? 28 : 0) + (snCaChep ? 16 : 0);
    return {
      shopLb: shop.lb,
      shopTran: shop.tran,
      freeTran,
      extraLb,
      extraTran,
      lb: shop.lb + extraLb,
      tran: shop.tran + freeTran + extraTran,
    };
  }, [snPacks, snGhepTranh, snBatGioi, snFreeShop, snPassFree, snPass328, snCaChep]);

  const ResetBtn = ({ onClick }: { onClick: () => void }) => (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5 hover:bg-rose-500/15 border border-white/10 hover:border-rose-500/35 text-slate-300 hover:text-rose-200 text-xs font-medium transition cursor-pointer shrink-0"
      title="Đặt lại về 0"
    >
      <RotateCcw className="w-3.5 h-3.5" />
      Reset
    </button>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white flex items-center gap-2">
          <Calculator className="w-6 h-6 text-amber-400" />
          Tổng Hợp Sự Kiện
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Tra cứu chi tiết, hình ảnh hướng dẫn và tính nhanh điểm, mốc thưởng, Lục Bảo cho toàn bộ sự kiện.
        </p>
      </div>

      {/* Event selector pills */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar sm:flex-wrap pb-1">
        {EVENT_TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => onSelectEvent(t.id)}
            className={`shrink-0 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition cursor-pointer ${
              selectedEvent === t.id
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-[#121722] text-slate-300 border-white/10 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Hoan Tu Kim Tieu */}
      {selectedEvent === 'hoan-tu' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Kim Tieu Bao Thi + Ty Le Nhan Khi Nau */}
          <div className="lg:col-span-7 space-y-5 self-start">
            <div className="rounded-2xl border border-white/10 bg-[#121722]/90 p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-semibold text-white">Kim Tiêu Bảo Thị (Gói Lục Bảo)</h2>
                <ResetBtn onClick={() => setHtPacks((prev) => prev.map((p) => ({ ...p, qty: 0 })))} />
              </div>
              {htPacks.map((p, idx) => (
                <div
                  key={p.lb}
                  className="flex items-center justify-between gap-2 rounded-xl bg-black/30 border border-white/8 px-3.5 py-2.5"
                >
                  <div>
                    <div className="text-sm font-semibold text-white">Gói {p.lb} Lục Bảo</div>
                    <div className="text-xs text-slate-400">
                      {p.tickets} vé / gói
                      {p.maxQty && p.maxQty > 0 ? ` • Tối đa ${p.maxQty} gói` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      min={0}
                      max={p.maxQty && p.maxQty > 0 ? p.maxQty : undefined}
                      value={p.qty}
                      onChange={(e) => {
                        let v = Math.max(0, Number(e.target.value) || 0);
                        if (p.maxQty && p.maxQty > 0) v = Math.min(v, p.maxQty);
                        setHtPacks((prev) => prev.map((x, i) => (i === idx ? { ...x, qty: v } : x)));
                      }}
                      className="w-18 rounded-lg bg-[#0b0e14] border border-white/15 px-2 py-1 text-center font-mono text-sm text-white"
                    />
                    <span className="w-16 text-right font-mono text-xs text-amber-300">
                      {(p.lb * p.qty).toLocaleString()} lb
                    </span>
                    <span className="w-16 text-right font-mono text-xs font-semibold text-emerald-400">
                      {(p.tickets * p.qty).toLocaleString()} vé
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Ty le nhan khi nau (Calculator) */}
            <div className="rounded-2xl border border-white/10 bg-[#121722]/90 p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-semibold text-white">Tỷ Lệ Nhận Khi Nấu (Kim Tiêu Tầm Vị)</h2>
                <ResetBtn
                  onClick={() => {
                    setHtDauDoQty(0);
                    setHtMeQty(0);
                  }}
                />
              </div>

              {/* Dau do input */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-black/30 border border-white/8 px-3.5 py-2.5">
                <div>
                  <div className="text-sm font-semibold text-white">Đậu đỏ</div>
                  <div className="text-xs text-slate-400">
                    ~ 2 vé &amp; 1 mảnh kim năm tỵ / đậu đỏ • Tối đa 30 (60 vé, &gt; 30 mảnh)
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={0}
                    max={30}
                    value={htDauDoQty}
                    onChange={(e) =>
                      setHtDauDoQty(Math.min(30, Math.max(0, Number(e.target.value) || 0)))
                    }
                    className="w-18 rounded-lg bg-[#0b0e14] border border-white/15 px-2 py-1 text-center font-mono text-sm text-white"
                  />
                  <div className="text-right font-mono text-xs min-w-28">
                    <div className="font-semibold text-emerald-400">~ {htTotals.nauDauDoTickets} vé</div>
                    <div className="text-amber-300">~ {htTotals.nauDauDoManh} mảnh kim</div>
                  </div>
                </div>
              </div>

              {/* Me input */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-black/30 border border-white/8 px-3.5 py-2.5">
                <div>
                  <div className="text-sm font-semibold text-white">Mè</div>
                  <div className="text-xs text-slate-400">
                    ~ 1 vé / mè • Tối đa 50 vé
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={htMeQty}
                    onChange={(e) =>
                      setHtMeQty(Math.min(50, Math.max(0, Number(e.target.value) || 0)))
                    }
                    className="w-18 rounded-lg bg-[#0b0e14] border border-white/15 px-2 py-1 text-center font-mono text-sm text-white"
                  />
                  <div className="text-right font-mono text-xs min-w-28">
                    <div className="font-semibold text-emerald-400">~ {htTotals.nauMeTickets} vé</div>
                  </div>
                </div>
              </div>

              {/* Reference notes */}
              <div className="rounded-xl border border-amber-500/25 bg-amber-500/8 px-3.5 py-2.5 text-xs text-amber-200 space-y-1">
                <div className="flex items-center gap-1.5 font-semibold text-amber-300">
                  <Info className="w-3.5 h-3.5 shrink-0" />
                  Tham khảo
                </div>
                <div className="flex flex-wrap gap-x-6 gap-y-1 text-slate-200">
                  <span>
                    Trung bình vé: <strong className="text-emerald-300 font-mono">250 vé</strong>
                  </span>
                  <span>
                    Trung bình điểm: <strong className="text-amber-300 font-mono">1k - 1k2 điểm</strong>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Kim Tieu Anh Dang + Total */}
          <div className="lg:col-span-5 space-y-5 self-start">
            <div className="rounded-2xl border border-white/10 bg-[#121722]/90 p-4 sm:p-5 space-y-3">
              <h2 className="font-semibold text-white">Kim Tiêu Ánh Đăng</h2>
              <label className="flex items-center justify-between rounded-xl bg-black/30 border border-white/8 px-3.5 py-2.5 cursor-pointer">
                <span className="flex items-center gap-2.5 text-sm text-slate-200">
                  <input
                    type="checkbox"
                    checked={htIncludeFree}
                    onChange={(e) => setHtIncludeFree(e.target.checked)}
                    className="accent-amber-500 w-4 h-4"
                  />
                  Nhận Free Ánh Đăng
                </span>
                <span className="font-mono text-sm font-semibold text-emerald-400">
                  +{htConfig.anhDang.freeTickets} vé
                </span>
              </label>
              <label className="flex items-center justify-between rounded-xl bg-black/30 border border-white/8 px-3.5 py-2.5 cursor-pointer">
                <span className="flex items-center gap-2.5 text-sm text-slate-200">
                  <input
                    type="checkbox"
                    checked={htInclude98}
                    onChange={(e) => setHtInclude98(e.target.checked)}
                    className="accent-amber-500 w-4 h-4"
                  />
                  Mở khóa gói {htConfig.anhDang.pack98Lb} Lục Bảo
                </span>
                <span className="font-mono text-sm font-semibold text-emerald-400">
                  +{htConfig.anhDang.pack98Tickets} vé
                </span>
              </label>
            </div>

            {/* Qua Kim Tieu 5 ngay */}
            <div className="rounded-2xl border border-white/10 bg-[#121722]/90 p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-white">Quà Kim Tiêu (5 ngày)</h2>
                <span className="text-xs text-amber-300 font-mono">
                  Tổng: {htConfig.quaKimTieu.totalLb} lb
                </span>
              </div>
              <label className="flex items-start justify-between gap-2 rounded-xl bg-black/30 border border-white/8 px-3.5 py-2.5 cursor-pointer">
                <span className="flex items-start gap-2.5 text-sm text-slate-200">
                  <input
                    type="checkbox"
                    checked={htIncludeQua5Ngay}
                    onChange={(e) => setHtIncludeQua5Ngay(e.target.checked)}
                    className="accent-amber-500 w-4 h-4 mt-0.5"
                  />
                  <span>
                    Mua đủ 5 ngày ({htConfig.quaKimTieu.daysTickets} vé + thưởng{' '}
                    {htConfig.quaKimTieu.bonus5DaysTickets} vé)
                    <span className="block text-xs text-rose-300 mt-0.5">
                      +{htConfig.quaKimTieu.dauDo} Đậu đỏ
                    </span>
                  </span>
                </span>
                <span className="font-mono text-sm font-semibold text-emerald-400 shrink-0">
                  +{htConfig.quaKimTieu.daysTickets + htConfig.quaKimTieu.bonus5DaysTickets} vé
                </span>
              </label>
            </div>

            {/* Kim Tieu Tam Vi */}
            <div className="rounded-2xl border border-white/10 bg-[#121722]/90 p-4 sm:p-5 space-y-3">
              <h2 className="font-semibold text-white">Kim Tiêu Tầm Vị (Nhiệm vụ)</h2>
              <label className="flex items-start justify-between gap-2 rounded-xl bg-black/30 border border-white/8 px-3.5 py-2.5 cursor-pointer">
                <span className="flex items-start gap-2.5 text-sm text-slate-200">
                  <input
                    type="checkbox"
                    checked={htIncludeCaNhan}
                    onChange={(e) => setHtIncludeCaNhan(e.target.checked)}
                    className="accent-amber-500 w-4 h-4 mt-0.5"
                  />
                  <span>
                    Nhiệm vụ cá nhân
                    <span className="block text-xs text-amber-300 mt-0.5">
                      +{htConfig.tamVi.caNhanManh}
                    </span>
                  </span>
                </span>
                <span className="font-mono text-sm font-semibold text-emerald-400 shrink-0">
                  +{htConfig.tamVi.caNhanTickets} vé
                </span>
              </label>
              <label className="flex items-start justify-between gap-2 rounded-xl bg-black/30 border border-white/8 px-3.5 py-2.5 cursor-pointer">
                <span className="flex items-start gap-2.5 text-sm text-slate-200">
                  <input
                    type="checkbox"
                    checked={htIncludeTongMon}
                    onChange={(e) => setHtIncludeTongMon(e.target.checked)}
                    className="accent-amber-500 w-4 h-4 mt-0.5"
                  />
                  <span>
                    Nhiệm vụ tông môn
                    <span className="block text-xs text-amber-300 mt-0.5">
                      +{htConfig.tamVi.tongMonManh}
                    </span>
                  </span>
                </span>
                <span className="font-mono text-sm font-semibold text-emerald-400 shrink-0">
                  +{htConfig.tamVi.tongMonTickets} vé
                </span>
              </label>
            </div>

            <div className="rounded-2xl border border-amber-500/25 bg-[#121722]/95 p-4 sm:p-5 space-y-3">
              <h2 className="font-semibold text-amber-300 text-sm">Tổng Kết Hoan Tụ Kim Tiêu</h2>
              <div className="space-y-1.5 text-xs text-slate-300">
                <div className="flex justify-between">
                  <span>Ánh Đăng:</span>
                  <span className="font-mono">
                    {htTotals.anhDangLb} lb • <strong className="text-emerald-300">{htTotals.anhDangTickets} vé</strong>
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Quà Kim Tiêu (5 ngày):</span>
                  <span className="font-mono">
                    {htTotals.quaLb} lb • <strong className="text-emerald-300">{htTotals.quaTickets} vé</strong>
                    {htTotals.dauDo > 0 && <span className="text-rose-300"> • {htTotals.dauDo} đậu đỏ</span>}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Tầm Vị (Nhiệm vụ):</span>
                  <span className="font-mono">
                    <strong className="text-emerald-300">{htTotals.tamViTickets} vé</strong>
                    {htTotals.tamViManh > 0 && (
                      <span className="text-sky-300"> • {htTotals.tamViManh} mảnh</span>
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Nấu ăn (Đậu đỏ + Mè):</span>
                  <span className="font-mono">
                    <strong className="text-emerald-300">~ {htTotals.nauTickets} vé</strong>
                    {htTotals.nauDauDoManh > 0 && (
                      <span className="text-sky-300"> • ~ {htTotals.nauDauDoManh} mảnh</span>
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Bảo Thị:</span>
                  <span className="font-mono">
                    {htTotals.baoThiLb.toLocaleString()} lb •{' '}
                    <strong className="text-emerald-300">{htTotals.baoThiTickets.toLocaleString()} vé</strong>
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2.5 pt-1">
                <div className="rounded-xl bg-amber-500/12 border border-amber-500/30 p-3 text-center">
                  <div className="text-[11px] text-slate-400">Tổng Lục Bảo</div>
                  <div className="text-xl sm:text-2xl font-bold text-amber-400 font-mono">
                    {htTotals.totalLb.toLocaleString()}
                  </div>
                </div>
                <div className="rounded-xl bg-emerald-500/12 border border-emerald-500/30 p-3 text-center">
                  <div className="text-[11px] text-slate-400">Tổng Vé</div>
                  <div className="text-xl sm:text-2xl font-bold text-emerald-400 font-mono">
                    {htTotals.totalTickets.toLocaleString()}
                  </div>
                </div>
                <div className="rounded-xl bg-sky-500/12 border border-sky-500/30 p-3 text-center">
                  <div className="text-[11px] text-slate-400">Tổng Mảnh Kim</div>
                  <div className="text-xl sm:text-2xl font-bold text-sky-300 font-mono">
                    {htTotals.totalManhKim.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lam Nguyet */}
      {selectedEvent === 'lam-nguyet' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-amber-500/25 bg-amber-500/8 p-3.5 text-xs text-amber-200 flex items-start gap-2">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              <strong>Lưu ý:</strong> Các mục có dấu <strong>??</strong> (Nhiệm vụ hàng ngày 15 vé??, Nạp mốc 3000lb 200??) là số liệu tạm thời, chờ sự kiện mở lại sẽ kiểm tra chuẩn xác.
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Shop + Qua Doan Vien + Nap Moc */}
            <div className="lg:col-span-7 space-y-5">
              <div className="rounded-2xl border border-white/10 bg-[#121722]/90 p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-semibold text-white">Shop Lãm Nguyệt</h2>
                  <ResetBtn onClick={() => setLnPacks((prev) => prev.map((p) => ({ ...p, qty: 0 })))} />
                </div>
                {lnPacks.map((p, idx) => (
                  <div
                    key={p.lb}
                    className="flex items-center justify-between gap-2 rounded-xl bg-black/30 border border-white/8 px-3.5 py-2.5"
                  >
                    <div>
                      <div className="text-sm font-semibold text-white">Gói {p.lb} Lục Bảo</div>
                      <div className="text-xs text-slate-400">
                        {p.tickets} vé / gói •{' '}
                        {p.maxQty ? `Tối đa ${p.maxQty} gói` : 'Không giới hạn'}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <input
                        type="number"
                        min={0}
                        max={p.maxQty}
                        value={p.qty}
                        onChange={(e) => {
                          let v = Math.max(0, Number(e.target.value) || 0);
                          if (p.maxQty) v = Math.min(v, p.maxQty);
                          setLnPacks((prev) => prev.map((x, i) => (i === idx ? { ...x, qty: v } : x)));
                        }}
                        className="w-18 rounded-lg bg-[#0b0e14] border border-white/15 px-2 py-1 text-center font-mono text-sm text-white"
                      />
                      <span className="w-16 text-right font-mono text-xs text-amber-300">
                        {(p.lb * p.qty).toLocaleString()} lb
                      </span>
                      <span className="w-16 text-right font-mono text-xs font-semibold text-emerald-400">
                        {(p.tickets * p.qty).toLocaleString()} vé
                      </span>
                    </div>
                  </div>
                ))}

                <div className="flex items-center justify-between rounded-xl bg-amber-500/10 border border-amber-500/25 px-3.5 py-2.5 mt-1">
                  <span className="text-xs sm:text-sm font-semibold text-amber-200">
                    Tổng Lục Bảo từ Shop
                  </span>
                  <span className="font-mono font-bold text-base text-amber-400">
                    {lnTotals.shopLb.toLocaleString()} lb
                  </span>
                </div>
              </div>

              {/* Qua doan vien (separate card) */}
              <div className="rounded-2xl border border-amber-500/25 bg-[#121722]/90 p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-semibold text-amber-200 text-sm">Quà Đoàn Viên</h2>
                  <ResetBtn onClick={() => setLnQuaDoanVienQty(0)} />
                </div>
                <div className="flex items-center justify-between gap-2 rounded-xl bg-black/30 border border-white/8 px-3.5 py-2.5">
                  <div>
                    <div className="text-sm font-semibold text-white">Gói 6 Lục Bảo</div>
                    <div className="text-xs text-slate-400">4 vé / ngày • Tối đa 4 ngày</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      min={0}
                      max={4}
                      value={lnQuaDoanVienQty}
                      onChange={(e) =>
                        setLnQuaDoanVienQty(Math.min(4, Math.max(0, Number(e.target.value) || 0)))
                      }
                      className="w-18 rounded-lg bg-[#0b0e14] border border-white/15 px-2 py-1 text-center font-mono text-sm text-white"
                    />
                    <span className="w-16 text-right font-mono text-xs text-amber-300">
                      {lnTotals.quaDvLb} lb
                    </span>
                    <span className="w-16 text-right font-mono text-xs font-semibold text-emerald-400">
                      {lnTotals.quaDvTickets} vé
                    </span>
                  </div>
                </div>
              </div>

              {/* Nap moc (independent mechanic) */}
              <div className="rounded-2xl border border-white/10 bg-[#121722]/90 overflow-hidden">
                <div className="px-4 sm:px-5 py-3 border-b border-white/10 bg-white/[0.02] flex flex-wrap justify-between items-center gap-2">
                  <div>
                    <h2 className="font-semibold text-white text-sm">Nạp Mốc Lãm Nguyệt (Cơ chế tích nạp riêng)</h2>
                    <div className="text-[11px] text-slate-400">Nhấn chọn mốc tích nạp đạt được</div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-mono text-emerald-300 font-semibold">
                      +{lnTotals.napMocTickets} vé
                    </span>
                    <ResetBtn onClick={() => setLnNapMocIdx(-1)} />
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-3.5">
                  {LAM_NGUYET_NAP_MOC.map((m, idx) => {
                    const reached = lnNapMocIdx >= idx;
                    return (
                      <button
                        type="button"
                        key={m.lb}
                        onClick={() => setLnNapMocIdx(lnNapMocIdx === idx ? idx - 1 : idx)}
                        className={`rounded-xl border p-2.5 flex items-center justify-between transition cursor-pointer ${
                          reached
                            ? 'bg-emerald-500/15 border-emerald-500/40'
                            : 'bg-black/30 border-white/8 hover:border-amber-500/35'
                        }`}
                      >
                        <span className="text-xs font-mono text-amber-200">{m.lb} lb</span>
                        <span className="text-xs font-mono font-bold text-emerald-300">
                          +{m.tickets}
                          {m.uncertain ? '??' : ' vé'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: Free/Daily + Thinh Yen + Doan Vien + Summary */}
            <div className="lg:col-span-5 space-y-4 self-start">
              <div className="rounded-2xl border border-white/10 bg-[#121722]/90 p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-semibold text-white text-sm">Hoạt Động & Miễn Phí (4 ngày)</h2>
                  <ResetBtn
                    onClick={() => {
                      setLnDailyFree(true);
                      setLnDailyBatGioi(true);
                      setLnDailyQuest(true);
                      setLnThinhYenIdx(-1);
                      setLnDoanVienIdx(-1);
                    }}
                  />
                </div>

                <div className="space-y-2">
                  <label className="flex items-center justify-between rounded-xl bg-black/30 border border-white/8 px-3 py-2 cursor-pointer">
                    <span className="flex items-center gap-2 text-xs sm:text-sm text-slate-200">
                      <input
                        type="checkbox"
                        checked={lnDailyFree}
                        onChange={(e) => setLnDailyFree(e.target.checked)}
                        className="accent-amber-500 w-4 h-4"
                      />
                      Free hàng ngày (5 vé/ngày)
                    </span>
                    <span className="font-mono text-xs text-emerald-400">
                      +{lnDailyFree ? LN_EVENT_DAYS * 5 : 0} vé
                    </span>
                  </label>
                  <label className="flex items-center justify-between rounded-xl bg-black/30 border border-white/8 px-3 py-2 cursor-pointer">
                    <span className="flex items-center gap-2 text-xs sm:text-sm text-slate-200">
                      <input
                        type="checkbox"
                        checked={lnDailyBatGioi}
                        onChange={(e) => setLnDailyBatGioi(e.target.checked)}
                        className="accent-amber-500 w-4 h-4"
                      />
                      Bát Giới hàng ngày (10 vé/ngày)
                    </span>
                    <span className="font-mono text-xs text-emerald-400">
                      +{lnDailyBatGioi ? LN_EVENT_DAYS * 10 : 0} vé
                    </span>
                  </label>
                  <label className="flex items-center justify-between rounded-xl bg-black/30 border border-white/8 px-3 py-2 cursor-pointer">
                    <span className="flex items-center gap-2 text-xs sm:text-sm text-slate-200">
                      <input
                        type="checkbox"
                        checked={lnDailyQuest}
                        onChange={(e) => setLnDailyQuest(e.target.checked)}
                        className="accent-amber-500 w-4 h-4"
                      />
                      Nhiệm vụ hàng ngày (15 vé??/ngày)
                    </span>
                    <span className="font-mono text-xs text-emerald-400">
                      +{lnDailyQuest ? LN_EVENT_DAYS * 15 : 0} vé
                    </span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Thịnh Yến Tông Môn</label>
                    <select
                      value={lnThinhYenIdx}
                      onChange={(e) => setLnThinhYenIdx(Number(e.target.value))}
                      className="w-full rounded-xl bg-[#0b0e14] border border-white/15 px-3 py-2 text-xs text-white"
                    >
                      <option value={-1}>Chưa đạt (0 vé)</option>
                      {LAM_NGUYET_THINH_YEN.map((t, i) => (
                        <option key={t.tier} value={i}>
                          Đạt mốc {t.tier} (+{t.tickets} vé)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Đoàn Viên (Free)</label>
                    <select
                      value={lnDoanVienIdx}
                      onChange={(e) => setLnDoanVienIdx(Number(e.target.value))}
                      className="w-full rounded-xl bg-[#0b0e14] border border-white/15 px-3 py-2 text-xs text-white"
                    >
                      <option value={-1}>Chưa đạt (0 vé)</option>
                      {LAM_NGUYET_DOAN_VIEN.map((d, i) => (
                        <option key={d.moc} value={i}>
                          Mốc {d.moc.toLocaleString()} (+{d.tickets} vé)
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Total Summary */}
              <div className="rounded-2xl border border-amber-500/25 bg-[#121722]/95 p-4 sm:p-5 space-y-3">
                <h2 className="font-semibold text-amber-300 text-sm">Tổng Kết Lãm Nguyệt</h2>
                <div className="space-y-1 text-xs text-slate-300">
                  <div className="flex justify-between">
                    <span>Shop Lãm Nguyệt:</span>
                    <span className="font-mono">
                      <span className="text-amber-300">{lnTotals.shopLb.toLocaleString()} lb</span> •{' '}
                      <strong className="text-emerald-300">{lnTotals.shopTickets.toLocaleString()} vé</strong>
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Quà Đoàn Viên:</span>
                    <span className="font-mono">
                      <span className="text-amber-300">{lnTotals.quaDvLb} lb</span> •{' '}
                      <strong className="text-emerald-300">{lnTotals.quaDvTickets} vé</strong>
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Nạp mốc:</span>
                    <strong className="font-mono text-emerald-300">+{lnTotals.napMocTickets} vé</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Thịnh yến + Đoàn viên (Free):</span>
                    <strong className="font-mono text-emerald-300">
                      +{lnTotals.thinhYenTickets + lnTotals.doanVienTickets} vé
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Hàng ngày (4 ngày):</span>
                    <strong className="font-mono text-emerald-300">+{lnTotals.dailyTickets} vé</strong>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="rounded-xl bg-amber-500/12 border border-amber-500/30 p-3 text-center">
                    <div className="text-xs text-slate-400">Tổng Lục Bảo</div>
                    <div className="text-2xl font-bold text-amber-400 font-mono">
                      {lnTotals.totalLb.toLocaleString()}
                    </div>
                  </div>
                  <div className="rounded-xl bg-emerald-500/12 border border-emerald-500/30 p-3 text-center">
                    <div className="text-xs text-slate-400">Tổng Vé</div>
                    <div className="text-2xl font-bold text-emerald-400 font-mono">
                      {lnTotals.totalTickets.toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lam Lang Tien Cac */}
      {selectedEvent === 'lam-lang' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {LAM_LANG_EVENTS.map((ev, idx) => (
                <button
                  key={ev.title}
                  onClick={() => setLlEventIdx(idx)}
                  className={`shrink-0 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                    idx === llEventIdx
                      ? 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                      : 'bg-[#121722] border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {ev.title}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-60">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={llSearch}
                onChange={(e) => setLlSearch(e.target.value)}
                placeholder="Tìm vật phẩm..."
                className="w-full rounded-xl bg-[#121722] border border-white/12 pl-9 pr-3 py-1.5 text-sm text-white"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#121722]/90 overflow-hidden">
            <div className="px-4 sm:px-5 py-3.5 border-b border-white/10 bg-white/[0.02] flex items-center justify-between">
              <h2 className="font-semibold text-white">{activeLL.title}</h2>
              <span className="text-xs text-amber-300 font-semibold">Tổng 6 tầng: 2,300 Đồng Lâm Lang</span>
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-slate-400 border-b border-white/8 bg-black/25">
                    <th className="py-2.5 px-4">Tầng</th>
                    <th className="py-2.5 px-3">Vật phẩm 1</th>
                    <th className="py-2.5 px-3">Vật phẩm 2</th>
                    <th className="py-2.5 px-3">Vật phẩm 3</th>
                    <th className="py-2.5 px-3 text-right">Giá Đồng</th>
                    <th className="py-2.5 px-4">Điều kiện mở khóa</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/6">
                  {filteredFloors.map((f) => (
                    <tr key={f.floor} className="hover:bg-white/[0.02]">
                      <td className="py-3 px-4 font-semibold text-amber-300 whitespace-nowrap">{f.floor}</td>
                      <td className="py-3 px-3 text-slate-200">{f.item1}</td>
                      <td className="py-3 px-3 text-slate-200">{f.item2}</td>
                      <td className="py-3 px-3 text-slate-200">{f.item3}</td>
                      <td className="py-3 px-3 text-right font-mono font-semibold text-emerald-300">
                        {f.price.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-400">{f.unlockCondition}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden divide-y divide-white/8">
              {filteredFloors.map((f) => (
                <div key={f.floor} className="p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-amber-300">{f.floor}</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 font-mono text-xs font-semibold">
                      {f.price.toLocaleString()} Đồng
                    </span>
                  </div>
                  <ul className="text-xs text-slate-200 space-y-1 pl-3 list-disc marker:text-amber-500">
                    <li>{f.item1}</li>
                    <li>{f.item2}</li>
                    <li>{f.item3}</li>
                  </ul>
                  {f.unlockCondition !== '-' && (
                    <div className="text-[11px] text-slate-400">{f.unlockCondition}</div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#121722]/90 p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-white">Ảnh Tổng Hợp Lâm Lang Tiên Các (2 ảnh)</span>
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <ZoomIn className="w-3.5 h-3.5" /> Nhấn để xem full
              </span>
            </div>
            {(() => {
              const llImages: LightboxImage[] = [
                { file: '/images/image3.png', title: 'Lâm Lang Tiên Các - Thỏ thỏ Nhạc Viên (Tầng 6)' },
                { file: '/images/lam-lang-linh-ky.jpg', title: 'Lâm Lang Tiên Các - Linh Kỵ Nhạc Viên (Tầng 6)' },
              ];
              return (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {llImages.map((img, idx) => (
                    <button
                      key={img.file}
                      onClick={() => onOpenImage(llImages, idx)}
                      className="group text-left overflow-hidden rounded-xl border border-white/10 hover:border-amber-400/50 bg-black/30 transition cursor-pointer"
                    >
                      <div className="overflow-hidden">
                        <img
                          src={img.file}
                          alt={img.title}
                          className="w-full h-56 sm:h-64 object-cover group-hover:scale-[1.02] transition duration-300"
                        />
                      </div>
                      <div className="px-3 py-2 text-xs font-medium text-slate-300 border-t border-white/8">
                        {img.title}
                      </div>
                    </button>
                  ))}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Kim Tuong */}
      {selectedEvent === 'kim-tuong' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-6">
              <div className="rounded-2xl border border-white/10 bg-[#121722]/90 p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="font-semibold text-white text-sm sm:text-base flex items-center gap-2">
                <Calculator className="w-4 h-4 text-amber-400" />
                Gói Vé Quay Kim Tướng
              </div>
              <ResetBtn onClick={() => setKimPacks((prev) => prev.map((p) => ({ ...p, qty: 0 })))} />
            </div>
            <div className="space-y-2.5">
              {kimPacks.map((p, idx) => (
                <div
                  key={p.lb}
                  className="flex items-center justify-between gap-3 rounded-xl bg-black/30 border border-white/8 px-3.5 py-2.5"
                >
                  <div>
                    <div className="text-sm font-medium text-white">{p.label}</div>
                    <div className="text-xs text-slate-400">
                      {p.tickets} vé / gói •{' '}
                      {p.maxQty ? `Tối đa ${p.maxQty} gói` : 'Không giới hạn'}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      min={0}
                      max={p.maxQty}
                      value={p.qty}
                      onChange={(e) => {
                        let val = Math.max(0, Number(e.target.value) || 0);
                        if (p.maxQty) val = Math.min(val, p.maxQty);
                        setKimPacks((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, qty: val } : item))
                        );
                      }}
                      className="w-18 rounded-lg bg-[#0b0e14] border border-white/15 px-2.5 py-1.5 text-center text-sm font-mono text-white"
                    />
                    <span className="text-xs text-amber-300 font-mono w-16 text-right">
                      {(p.lb * p.qty).toLocaleString()} lb
                    </span>
                    <span className="text-xs text-emerald-300 font-mono font-semibold w-14 text-right">
                      {(p.tickets * p.qty).toLocaleString()} vé
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#121722]/90 overflow-hidden">
            <div className="px-4 sm:px-5 py-3.5 border-b border-white/10 bg-white/[0.02] flex items-center justify-between">
              <h2 className="font-semibold text-white text-sm sm:text-base">Bảng Thưởng Xếp Hạng Kim Tướng</h2>
              <span className="text-xs text-amber-300 font-semibold">Top 1 → 400</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 p-4">
              {KIM_TUONG_RANK_REWARDS.map((r, i) => (
                <div
                  key={r.rank}
                  className={`rounded-xl border p-3 text-center ${
                    i === 0
                      ? 'bg-amber-500/15 border-amber-500/40'
                      : i <= 2
                      ? 'bg-amber-500/8 border-amber-500/25'
                      : 'bg-black/30 border-white/8'
                  }`}
                >
                  <div className="text-xs text-slate-400">{r.rank}</div>
                  <div className="font-mono font-bold text-base text-amber-300 mt-1">
                    {r.shards} mảnh
                  </div>
                </div>
              ))}
            </div>
          </div>
          </div>

          <div className="lg:col-span-5 space-y-4 self-start">
            <div className="rounded-2xl border border-white/10 bg-[#121722]/90 p-4 sm:p-5 space-y-2.5">
              <h2 className="font-semibold text-white text-sm">Số vé miễn phí có thể mỗi mùa</h2>
              <label className="flex items-center justify-between rounded-xl bg-black/30 border border-white/8 px-3.5 py-2.5 cursor-pointer">
                <span className="flex items-center gap-2.5 text-sm text-slate-200">
                  <input
                    type="checkbox"
                    checked={kimFree}
                    onChange={(e) => setKimFree(e.target.checked)}
                    className="accent-amber-500 w-4 h-4"
                  />
                  Free
                </span>
                <span className="font-mono text-sm font-semibold text-emerald-400">+13 vé</span>
              </label>
              <label className="flex items-center justify-between rounded-xl bg-black/30 border border-white/8 px-3.5 py-2.5 cursor-pointer">
                <span className="flex items-center gap-2.5 text-sm text-slate-200">
                  <input
                    type="checkbox"
                    checked={kimDanh}
                    onChange={(e) => setKimDanh(e.target.checked)}
                    className="accent-amber-500 w-4 h-4"
                  />
                  Đánh
                </span>
                <span className="font-mono text-sm font-semibold text-emerald-400">+15 vé</span>
              </label>
              <label className="flex items-center justify-between rounded-xl bg-black/30 border border-white/8 px-3.5 py-2.5 cursor-pointer">
                <span className="flex items-center gap-2.5 text-sm text-slate-200">
                  <input
                    type="checkbox"
                    checked={kimCotTruyen}
                    onChange={(e) => setKimCotTruyen(e.target.checked)}
                    className="accent-amber-500 w-4 h-4"
                  />
                  Cốt truyện
                </span>
                <span className="font-mono text-sm font-semibold text-emerald-400">+20 vé</span>
              </label>
            </div>

            <div className="rounded-2xl border border-amber-500/25 bg-[#121722]/95 p-4 sm:p-5 space-y-3">
              <h2 className="font-semibold text-amber-300 text-sm">Tổng Kết Kim Tướng</h2>
              <div className="space-y-1 text-xs text-slate-300">
                <div className="flex justify-between">
                  <span>Vé miễn phí / hoạt động:</span>
                  <strong className="font-mono text-emerald-300">{kimTotals.freeTickets} vé</strong>
                </div>
                <div className="flex justify-between">
                  <span>Vé mua từ gói:</span>
                  <strong className="font-mono text-emerald-300">{kimTotals.packTickets} vé</strong>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="rounded-xl bg-amber-500/12 border border-amber-500/30 p-3 text-center">
                  <div className="text-xs text-slate-400">Tổng Lục Bảo</div>
                  <div className="text-2xl font-bold text-amber-400 font-mono">{kimTotals.lb}</div>
                </div>
                <div className="rounded-xl bg-emerald-500/12 border border-emerald-500/30 p-3 text-center">
                  <div className="text-xs text-slate-400">Tổng Vé</div>
                  <div className="text-2xl font-bold text-emerald-400 font-mono">{kimTotals.tickets}</div>
                </div>
              </div>
            </div>
          </div>
          </div>
        </div>
      )}

      {/* Doi Quyet Dinh Cao */}
      {selectedEvent === 'doi-quyet' && (
        <div className="space-y-6">
          {/* Rules summary banner */}
          <div className="rounded-2xl border border-amber-500/25 bg-amber-500/8 p-4 space-y-2">
            <div className="font-semibold text-amber-300 text-sm flex items-center gap-2">
              <Info className="w-4 h-4 shrink-0" />
              Cơ chế Đối Quyết Đỉnh Cao (30 ngày = 15 đợt)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs text-slate-200">
              <div className="rounded-xl bg-black/30 px-3 py-2">
                <span className="text-slate-400">Thời gian:</span>{' '}
                <strong>30 ngày</strong> (2 ngày/đợt = <strong>15 đợt</strong>)
              </div>
              <div className="rounded-xl bg-black/30 px-3 py-2">
                <span className="text-slate-400">Lượt đánh:</span>{' '}
                <strong>15 trận/ngày</strong> (450 trận/mùa)
              </div>
              <div className="rounded-xl bg-black/30 px-3 py-2">
                <span className="text-slate-400">Điểm trận:</span>{' '}
                <strong className="text-emerald-300">Win +20đ</strong> •{' '}
                <strong className="text-rose-300">Lose +15đ</strong>
              </div>
              <div className="rounded-xl bg-black/30 px-3 py-2">
                <span className="text-slate-400">Kết thúc đợt:</span> Nhận điểm tổng kết +{' '}
                <strong className="text-amber-300">Tăng / Giữ / Giảm</strong> rank
              </div>
            </div>
          </div>

          {/* Season Simulator Controls + Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 rounded-2xl border border-amber-500/25 bg-[#121722]/95 p-4 sm:p-5 space-y-4 self-start">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-semibold text-amber-300 text-sm sm:text-base flex items-center gap-2">
                  <Calculator className="w-4 h-4" />
                  Tính Tổng Điểm Mùa (15 Đợt)
                </h2>
                <ResetBtn
                  onClick={() => {
                    setDqCurrentPts(0);
                    setDqCurrentRound(1);
                    setDqStartRankIdx(0);
                    setDqMatchesPerDay(15);
                    setDqWinRate(50);
                    setDqRoundActions(Array.from({ length: 15 }, (_, i) => (i < 12 ? 'up' : 'stay')));
                  }}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Điểm hiện tại</label>
                  <input
                    type="number"
                    min={0}
                    value={dqCurrentPts}
                    onChange={(e) => setDqCurrentPts(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full rounded-xl bg-[#0b0e14] border border-white/15 px-3 py-2 text-sm font-mono text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Rank hiện tại</label>
                  <select
                    value={dqStartRankIdx}
                    onChange={(e) => setDqStartRankIdx(Number(e.target.value))}
                    className="w-full rounded-xl bg-[#0b0e14] border border-white/15 px-3 py-2 text-sm text-white"
                  >
                    {DOI_QUYET_RANKS.map((r, i) => (
                      <option key={r.rank} value={i}>
                        {r.rank}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Đang ở đợt (1 → 15)</label>
                  <select
                    value={dqCurrentRound}
                    onChange={(e) => setDqCurrentRound(Number(e.target.value))}
                    className="w-full rounded-xl bg-[#0b0e14] border border-white/15 px-3 py-2 text-sm text-white"
                  >
                    {Array.from({ length: 15 }, (_, i) => i + 1).map((num) => (
                      <option key={num} value={num}>
                        Đợt {num} (còn {16 - num} đợt)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Số trận / ngày (tối đa 15)</label>
                  <input
                    type="number"
                    min={0}
                    max={15}
                    value={dqMatchesPerDay}
                    onChange={(e) => setDqMatchesPerDay(Math.min(15, Math.max(0, Number(e.target.value) || 0)))}
                    className="w-full rounded-xl bg-[#0b0e14] border border-white/15 px-3 py-2 text-sm font-mono text-white"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">Tỷ lệ thắng dự kiến</span>
                  <strong className="font-mono text-emerald-300">
                    {dqWinRate}% Win ({dqSim.totalMatches} trận / {dqSim.remainingDays} ngày)
                  </strong>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={dqWinRate}
                  onChange={(e) => setDqWinRate(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              {/* Quick Presets */}
              <div className="space-y-1.5">
                <div className="text-xs text-slate-400">Kịch bản nhanh cho 15 đợt:</div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setDqRoundActions(Array.from({ length: 15 }, (_, i) => (i < 12 ? 'up' : 'stay')))
                    }
                    className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-xs cursor-pointer"
                  >
                    Leo thẳng lên Đỏ
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDqRoundActions(Array.from({ length: 15 }, (_, i) => (i % 2 === 0 ? 'up' : 'stay')))
                    }
                    className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs cursor-pointer"
                  >
                    Tăng 1 – Giữ 1
                  </button>
                  <button
                    type="button"
                    onClick={() => setDqRoundActions(Array.from({ length: 15 }, () => 'stay'))}
                    className="px-2.5 py-1 rounded-lg bg-white/8 hover:bg-white/15 border border-white/15 text-slate-300 text-xs cursor-pointer"
                  >
                    Giữ nguyên rank
                  </button>
                </div>
              </div>

              {/* Totals */}
              <div className="space-y-2 border-t border-white/10 pt-3 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>Điểm hiện có:</span>
                  <strong className="font-mono text-white">{dqCurrentPts.toLocaleString()}đ</strong>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Rank cao nhất / Cuối mùa:</span>
                  <strong className="text-amber-300">
                    {dqSim.peakRank} / {dqSim.finalRank}
                  </strong>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Điểm đánh trận ({dqSim.totalMatches} trận):</span>
                  <strong className="font-mono text-sky-300">
                    +{dqSim.totalMatchPts.toLocaleString()}đ
                  </strong>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Điểm thưởng lên Rank mới:</span>
                  <strong className="font-mono text-amber-300">
                    +{dqSim.totalRankBonus.toLocaleString()}đ
                  </strong>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Điểm tổng kết ({dqSim.remainingRoundCount} đợt còn lại):</span>
                  <strong className="font-mono text-emerald-300">
                    +{dqSim.totalRoundEnd.toLocaleString()}đ
                  </strong>
                </div>
                <div className="rounded-xl bg-amber-500/15 border border-amber-500/35 p-3.5 text-center mt-2">
                  <div className="text-xs text-amber-200">TỔNG ĐIỂM DỰ KIẾN CẢ MÙA</div>
                  <div className="text-3xl font-bold text-amber-400 font-mono mt-0.5">
                    {dqSim.grandTotal.toLocaleString()}đ
                  </div>
                </div>
              </div>
            </div>

            {/* 15-Round Interactive Table */}
            <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#121722]/90 overflow-hidden">
              <div className="px-4 sm:px-5 py-3.5 border-b border-white/10 bg-white/[0.02] flex justify-between items-center">
                <h2 className="font-semibold text-white text-sm sm:text-base">
                  Lộ Trình Chi Tiết 15 Đợt (2 ngày / đợt)
                </h2>
                <span className="text-xs text-slate-400">Chọn kết quả mỗi đợt</span>
              </div>
              <div className="overflow-x-auto max-h-[460px] overflow-y-auto">
                <table className="w-full text-xs sm:text-sm">
                  <thead className="sticky top-0 bg-[#0d111a] z-10">
                    <tr className="text-left text-xs text-slate-400 border-b border-white/8">
                      <th className="py-2.5 px-3">Đợt</th>
                      <th className="py-2.5 px-2.5">Rank</th>
                      <th className="py-2.5 px-2.5 text-center">Kết quả đợt</th>
                      <th className="py-2.5 px-2.5 text-right">Tổng kết</th>
                      <th className="py-2.5 px-3 text-right">Thưởng rank</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/6">
                    {dqSim.rounds.map((r) => (
                      <tr key={r.round} className="hover:bg-white/[0.02]">
                        <td className="py-2 px-3 font-mono text-slate-400 whitespace-nowrap">
                          Đợt {r.round}
                        </td>
                        <td className="py-2 px-2.5 whitespace-nowrap">
                          <span className="font-semibold text-amber-200">{r.fromRank}</span>
                          {r.toRank !== r.fromRank && (
                            <span className="text-slate-400 text-xs"> → {r.toRank}</span>
                          )}
                        </td>
                        <td className="py-2 px-2.5">
                          <div className="flex justify-center gap-1">
                            {(
                              [
                                { k: 'up', label: '▲ Tăng', cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' },
                                { k: 'stay', label: '● Giữ', cls: 'bg-sky-500/20 text-sky-300 border-sky-500/40' },
                                { k: 'down', label: '▼ Giảm', cls: 'bg-rose-500/20 text-rose-300 border-rose-500/40' },
                              ] as const
                            ).map((opt) => (
                              <button
                                key={opt.k}
                                type="button"
                                onClick={() =>
                                  setDqRoundActions((prev) =>
                                    prev.map((a, i) => (i === r.actionIdx ? opt.k : a))
                                  )
                                }
                                className={`px-2 py-0.5 rounded border text-[11px] font-medium transition cursor-pointer ${
                                  r.action === opt.k
                                    ? opt.cls
                                    : 'bg-black/25 border-white/10 text-slate-500 hover:text-slate-300'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </td>
                        <td className="py-2 px-2.5 text-right font-mono text-emerald-300">
                          +{r.roundEndPts}
                        </td>
                        <td className="py-2 px-3 text-right font-mono text-amber-300">
                          {r.rankUpPts > 0 ? `+${r.rankUpPts.toLocaleString()}` : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Full 13-Rank Reference Table */}
          <div className="rounded-2xl border border-white/10 bg-[#121722]/90 overflow-hidden">
            <div className="px-4 sm:px-5 py-3.5 border-b border-white/10 bg-white/[0.02] flex justify-between items-center">
              <h2 className="font-semibold text-white">Bảng Tra Cứu 13 Bậc Rank</h2>
              <span className="text-xs text-amber-300 font-semibold">Tổng điểm thưởng rank: 15,700</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-slate-400 border-b border-white/8 bg-black/25">
                    <th className="py-2.5 px-4">Rank</th>
                    <th className="py-2.5 px-3">Quà thưởng rank</th>
                    <th className="py-2.5 px-3 text-right">Điểm thưởng rank</th>
                    <th className="py-2.5 px-4 text-right">Thưởng tổng kết đợt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/6">
                  {DOI_QUYET_RANKS.map((r, i) => (
                    <tr
                      key={r.rank}
                      className={dqSim.claimedRanks.has(i) ? 'bg-emerald-500/[0.07]' : 'hover:bg-white/[0.02]'}
                    >
                      <td className="py-2.5 px-4 font-semibold text-amber-200">{r.rank}</td>
                      <td className="py-2.5 px-3 text-slate-200">{r.rankReward}</td>
                      <td className="py-2.5 px-3 text-right font-mono text-sky-300">
                        {r.points.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono text-emerald-300">
                        {r.seasonReward.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Qua Tuyen Duyen (Tich Xa) */}
      {selectedEvent === 'tich-xa' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#121722]/90 overflow-hidden self-start">
            <div className="px-4 sm:px-5 py-3.5 border-b border-white/10 bg-white/[0.02] flex flex-wrap justify-between items-center gap-2">
              <h2 className="font-semibold text-white">Tính Điểm Quà Tuyên Duyên (Tích Xả)</h2>
              <div className="flex items-center gap-3">
                <span className="text-sm font-mono font-bold text-amber-400">
                  Tổng: {tichXaTotal.toLocaleString()} điểm
                </span>
                <ResetBtn onClick={() => setTichXa((prev) => prev.map((x) => ({ ...x, cur: 0 })))} />
              </div>
            </div>
            <div className="p-4 space-y-3">
              {tichXa.map((item, idx) => {
                const earned = item.pts * item.cur;
                const needQty = item.maxPts > 0 ? Math.ceil(item.maxPts / item.pts) : 0;
                const pct = item.maxPts > 0 ? Math.min(100, Math.round((earned / item.maxPts) * 100)) : 100;
                return (
                  <div key={item.name} className="rounded-xl border border-white/8 bg-[#0c1018] p-3.5 space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="font-semibold text-sm text-white">{item.name}</div>
                        <div className="text-xs text-slate-400">
                          {item.pts} điểm/cái
                          {item.maxPts > 0 && ` • Tối đa ${item.maxPts.toLocaleString()}đ (${needQty} cái)`}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <label className="text-xs text-slate-400">Hiện có:</label>
                        <input
                          type="number"
                          min={0}
                          max={needQty > 0 ? needQty : undefined}
                          value={item.cur}
                          onChange={(e) => {
                            let v = Math.max(0, Number(e.target.value) || 0);
                            if (needQty > 0) v = Math.min(v, needQty);
                            setTichXa((prev) => prev.map((x, i) => (i === idx ? { ...x, cur: v } : x)));
                          }}
                          className="w-24 rounded-lg bg-[#161c2c] border border-white/15 px-2.5 py-1.5 text-sm font-mono text-white text-right"
                        />
                        <span className="font-mono font-bold text-emerald-400 w-24 text-right">
                          {earned.toLocaleString()} đ
                        </span>
                      </div>
                    </div>
                    {item.maxPts > 0 && (
                      <div className="h-1.5 w-full rounded-full bg-white/8 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 rounded-full transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#121722]/90 overflow-hidden self-start">
            <div className="px-4 sm:px-5 py-3.5 border-b border-white/10 bg-white/[0.02] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Gift className="w-4 h-4 text-amber-400" />
                <h2 className="font-semibold text-white">Mốc Quà Tuyên Duyên</h2>
              </div>
              <span className="text-xs text-slate-400">7 mốc</span>
            </div>
            <div className="divide-y divide-white/8">
              {QUA_TUYEN_DUYEN_MILESTONES.map((m) => {
                const reached = tichXaTotal >= m.points;
                return (
                  <div
                    key={m.points}
                    className={`p-3.5 transition ${reached ? 'bg-emerald-500/10' : 'hover:bg-white/[0.02]'}`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-mono font-bold text-sm text-amber-300">
                        Mốc {m.points.toLocaleString()} điểm
                      </span>
                      {reached ? (
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          Đã đạt
                        </span>
                      ) : (
                        <span className="text-[11px] font-mono text-slate-500">
                          Thiếu {(m.points - tichXaTotal).toLocaleString()}đ
                        </span>
                      )}
                    </div>
                    <ul className="text-xs text-slate-200 space-y-1 pl-3.5 list-disc marker:text-amber-500">
                      {m.rewards.map((rw) => (
                        <li key={rw}>{rw}</li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Ho Du Tan Vien */}
      {selectedEvent === 'ho-du' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-5">
            <div className="rounded-2xl border border-white/10 bg-[#121722]/90 p-4 sm:p-5 space-y-3">
              <div className="flex justify-between items-center gap-2">
                <h2 className="font-semibold text-white">Điểm Vật Phẩm Hiện Có</h2>
                <div className="flex items-center gap-2.5">
                  <span className="font-mono font-bold text-amber-400 text-lg">
                    {hoDuItemTotal.toLocaleString()} đ
                  </span>
                  <ResetBtn onClick={() => setHoDuItems((prev) => prev.map((x) => ({ ...x, qty: 0 })))} />
                </div>
              </div>
              {hoDuItems.map((item, idx) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-2 rounded-xl bg-black/30 border border-white/8 px-3 py-2"
                >
                  <div>
                    <span className="text-sm text-white font-medium">{item.name}</span>
                    <span className="text-xs text-slate-400 ml-2">({item.pts}đ)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      value={item.qty}
                      onChange={(e) => {
                        const v = Math.max(0, Number(e.target.value) || 0);
                        setHoDuItems((prev) => prev.map((x, i) => (i === idx ? { ...x, qty: v } : x)));
                      }}
                      className="w-20 rounded-lg bg-[#0b0e14] border border-white/15 px-2 py-1 text-right font-mono text-sm text-white"
                    />
                    <span className="w-16 text-right font-mono text-sm text-emerald-400">
                      {(item.qty * item.pts).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="rounded-xl bg-black/35 border border-white/10 p-3 text-center">
                  <div className="text-[11px] text-slate-400">Điểm thưởng mốc quà</div>
                  <div className="text-xl font-bold text-sky-400 font-mono">
                    +{hoDuWithMilestones.bonus.toLocaleString()}đ
                  </div>
                </div>
                <div className="rounded-xl bg-emerald-500/12 border border-emerald-500/30 p-3 text-center">
                  <div className="text-[11px] text-slate-300">Tổng điểm khi đủ mốc</div>
                  <div className="text-xl font-bold text-emerald-400 font-mono">
                    {hoDuWithMilestones.total.toLocaleString()}đ
                  </div>
                </div>
              </div>
              <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-3 text-xs text-amber-200 space-y-1">
                <div>• Tích đủ <strong>2,625</strong> xả mở Shop 2 (nhận +375đ mốc quà → 3,000)</div>
                <div>• Tích đủ <strong>3,825</strong> xả mở Shop 3 (nhận +675đ mốc quà → 4,500)</div>
                <div>• Tích đủ <strong>4,925</strong> xả mở Shop 4 (nhận +1,075đ mốc quà → 6,000)</div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#121722]/90 p-4 sm:p-5 space-y-3">
              <div className="flex justify-between items-center gap-2">
                <div>
                  <h2 className="font-semibold text-white">Tính Gói Lục Bảo</h2>
                  <span className="text-xs text-slate-400">Lý ảnh = 20đ | Du long = 40đ</span>
                </div>
                <ResetBtn onClick={() => setHoDuPacks((prev) => prev.map((p) => ({ ...p, qty: 0 })))} />
              </div>
              {hoDuPacks.map((p, idx) => (
                <div
                  key={p.label}
                  className="flex items-center justify-between gap-2 rounded-xl bg-black/30 border border-white/8 px-3 py-2"
                >
                  <div>
                    <div className="text-xs sm:text-sm text-slate-200 font-medium">{p.label}</div>
                    <div className="text-[11px] text-slate-400">
                      {p.maxQty ? `Tối đa ${p.maxQty} gói` : 'Không giới hạn'}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      max={p.maxQty}
                      value={p.qty}
                      onChange={(e) => {
                        let v = Math.max(0, Number(e.target.value) || 0);
                        if (p.maxQty) v = Math.min(v, p.maxQty);
                        setHoDuPacks((prev) => prev.map((x, i) => (i === idx ? { ...x, qty: v } : x)));
                      }}
                      className="w-16 rounded-lg bg-[#0b0e14] border border-white/15 px-2 py-1 text-center font-mono text-sm text-white"
                    />
                    <span className="w-20 text-right font-mono text-xs text-amber-300">
                      {(p.perPack * p.qty * p.ptsEach).toLocaleString()}đ
                    </span>
                  </div>
                </div>
              ))}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-3 text-center">
                  <div className="text-xs text-slate-400">Tổng Lục Bảo</div>
                  <div className="text-xl font-bold text-amber-400 font-mono">{hoDuPackSummary.lb}</div>
                </div>
                <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-3 text-center">
                  <div className="text-xs text-slate-400">Tổng Điểm Gói</div>
                  <div className="text-xl font-bold text-emerald-400 font-mono">
                    {hoDuPackSummary.pts.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-white/10 bg-[#121722]/90 overflow-hidden self-start">
            <div className="px-4 sm:px-5 py-3.5 border-b border-white/10 bg-white/[0.02] flex items-center gap-2">
              <Gift className="w-4 h-4 text-amber-400" />
              <h2 className="font-semibold text-white">Bảng Mốc Quà Hồ Du Tân Viên</h2>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-400 border-b border-white/8 bg-black/25">
                  <th className="py-2.5 px-4">Mốc điểm</th>
                  <th className="py-2.5 px-3">Quà nhận</th>
                  <th className="py-2.5 px-4 text-right">Điểm quy đổi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/6">
                {HO_DU_MILESTONES.map((r) => (
                  <tr
                    key={r.moc}
                    className={hoDuWithMilestones.claimed.has(r.moc) ? 'bg-emerald-500/10' : 'hover:bg-white/[0.02]'}
                  >
                    <td className="py-2 px-4 font-mono font-semibold text-amber-200">{r.moc.toLocaleString()}</td>
                    <td className="py-2 px-3 text-slate-200">{r.qua}</td>
                    <td className="py-2 px-4 text-right font-mono text-emerald-300">+{r.d}đ</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Manh Ha Hoan Ca */}
      {selectedEvent === 'manh-ha' && (
        <div className="space-y-5">
          <div className="rounded-xl border border-amber-500/25 bg-amber-500/8 p-3.5 text-xs text-amber-200 flex items-start gap-2">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Hướng dẫn: Điền số lượng gói mua trong shop, nhập xu hiện có, chọn mốc Hoàn Trả và mốc Sát Cánh để tính Tổng Xu & Tổng Lục Bảo.
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#121722]/90 p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-semibold text-white">Gói Shop Lục Bảo</h2>
                <ResetBtn onClick={() => setMhPacks((prev) => prev.map((p) => ({ ...p, qty: 0 })))} />
              </div>
              {mhPacks.map((p, idx) => (
                <div
                  key={p.lb}
                  className="flex items-center justify-between gap-2 rounded-xl bg-black/30 border border-white/8 px-3 py-2.5"
                >
                  <div>
                    <div className="text-sm font-semibold text-white">Gói {p.lb} Lục Bảo</div>
                    <div className="text-xs text-slate-400">
                      {p.cam > 0 ? `${p.cam} hạt cam/gói` : `${p.vang} hạt vàng/gói`} •{' '}
                      {p.maxQty ? `Tối đa ${p.maxQty} gói` : 'Không giới hạn'}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      max={p.maxQty}
                      value={p.qty}
                      onChange={(e) => {
                        let v = Math.max(0, Number(e.target.value) || 0);
                        if (p.maxQty) v = Math.min(v, p.maxQty);
                        setMhPacks((prev) => prev.map((x, i) => (i === idx ? { ...x, qty: v } : x)));
                      }}
                      className="w-16 rounded-lg bg-[#0b0e14] border border-white/15 px-2 py-1 text-center font-mono text-sm text-white"
                    />
                    <span className="w-16 text-right font-mono text-xs text-amber-300">
                      {(p.qty * p.lb).toLocaleString()} lb
                    </span>
                  </div>
                </div>
              ))}
              <div className="flex items-center justify-between rounded-xl bg-amber-500/10 border border-amber-500/25 px-3.5 py-2.5 mt-1">
                <span className="text-xs sm:text-sm font-semibold text-amber-200">
                  Tổng Lục Bảo từ Shop
                </span>
                <span className="font-mono font-bold text-base text-amber-400">
                  {mhSummary.shopLb.toLocaleString()} lb
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-amber-500/25 bg-[#121722]/95 p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-semibold text-amber-300">Tổng Hợp Mạnh Hạ Hoan Ca</h2>
                <ResetBtn
                  onClick={() => {
                    setMhXuCo(0);
                    setMhMocHoanTra(0);
                    setMhMocSatCanh(0);
                  }}
                />
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Xu hiện có</label>
                  <input
                    type="number"
                    min={0}
                    value={mhXuCo}
                    onChange={(e) => setMhXuCo(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full rounded-xl bg-[#0b0e14] border border-white/15 px-3 py-2 text-sm font-mono text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Mốc Hoàn Trả</label>
                  <select
                    value={mhMocHoanTra}
                    onChange={(e) => setMhMocHoanTra(Number(e.target.value))}
                    className="w-full rounded-xl bg-[#0b0e14] border border-white/15 px-3 py-2 text-sm text-white"
                  >
                    {MANH_HA_HOAN_TRA.map((r) => (
                      <option key={r.moc} value={r.moc}>
                        Mốc {r.moc} (+{r.xuPhuongLuu} xu Phượng Lưu)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1">Mốc Sát Cánh</label>
                  <select
                    value={mhMocSatCanh}
                    onChange={(e) => setMhMocSatCanh(Number(e.target.value))}
                    className="w-full rounded-xl bg-[#0b0e14] border border-white/15 px-3 py-2 text-sm text-white"
                  >
                    {MANH_HA_SAT_CANH.map((r) => (
                      <option key={r.moc} value={r.moc}>
                        Mốc {r.moc} ({r.gia ? `${r.gia} ${r.donVi}` : r.donVi})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-slate-300 border-t border-white/10 pt-3">
                <div className="flex justify-between">
                  <span>Xu mua từ shop:</span>
                  <strong className="font-mono">{mhSummary.shopPts.toLocaleString()}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Xu mốc hoàn trả:</span>
                  <strong className="font-mono">{mhSummary.htXu.toLocaleString()}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Xu mốc sát cánh:</span>
                  <strong className="font-mono">{mhSummary.scXu.toLocaleString()}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Lục bảo từ shop / Sát cánh:</span>
                  <strong className="font-mono text-amber-300">
                    {mhSummary.shopLb.toLocaleString()} / {mhSummary.scLb.toLocaleString()} lb
                  </strong>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-emerald-500/12 border border-emerald-500/30 p-3 text-center">
                  <div className="text-xs text-slate-400">Tổng Xu</div>
                  <div className="text-2xl font-bold text-emerald-400 font-mono">
                    {mhSummary.totalXu.toLocaleString()}
                  </div>
                </div>
                <div className="rounded-xl bg-amber-500/12 border border-amber-500/30 p-3 text-center">
                  <div className="text-xs text-slate-400">Tổng Lục Bảo</div>
                  <div className="text-2xl font-bold text-amber-400 font-mono">
                    {mhSummary.totalLb.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Con Lon Tien Canh */}
      {selectedEvent === 'con-lon' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-white/10 bg-[#121722] p-3.5">
              <div className="text-xs text-slate-400">Tiên tủy / 1 giờ</div>
              <div className="text-lg font-bold text-amber-400">20 Tiên tủy</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#121722] p-3.5">
              <div className="text-xs text-slate-400">Tiên tủy / 12 giờ</div>
              <div className="text-lg font-bold text-amber-400">240 Tiên tủy</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#121722] p-3.5">
              <div className="text-xs text-slate-400">Dame gốc</div>
              <div className="text-lg font-bold text-rose-400">100 HP</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#121722] p-3.5">
              <div className="text-xs text-slate-400">Thời gian 1 turn</div>
              <div className="text-lg font-bold text-sky-400">3 phút</div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#121722]/90 p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-semibold text-white">
                <Clock className="w-4 h-4 text-amber-400" />
                Tính Thời Gian Đợi Tài Nguyên
              </div>
              <ResetBtn
                onClick={() => setConLon((prev) => prev.map((x) => ({ ...x, need: 0, cur: 0, rate: 0 })))}
              />
            </div>
            <div className="space-y-3">
              {conLon.map((res, idx) => {
                const remain = Math.max(0, res.need - res.cur);
                const hours = res.rate > 0 ? remain / res.rate : 0;
                const mins = Math.round(hours * 60);
                return (
                  <div
                    key={res.name}
                    className="rounded-xl bg-black/30 border border-white/8 p-3.5 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
                  >
                    <div className="sm:col-span-2 font-semibold text-amber-300">{res.name}</div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] text-slate-400 mb-1">Cần</label>
                      <input
                        type="number"
                        min={0}
                        value={res.need}
                        onChange={(e) => {
                          const v = Math.max(0, Number(e.target.value) || 0);
                          setConLon((prev) => prev.map((x, i) => (i === idx ? { ...x, need: v } : x)));
                        }}
                        className="w-full rounded-lg bg-[#0b0e14] border border-white/15 px-2.5 py-1.5 font-mono text-sm text-white"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] text-slate-400 mb-1">Hiện có</label>
                      <input
                        type="number"
                        min={0}
                        value={res.cur}
                        onChange={(e) => {
                          const v = Math.max(0, Number(e.target.value) || 0);
                          setConLon((prev) => prev.map((x, i) => (i === idx ? { ...x, cur: v } : x)));
                        }}
                        className="w-full rounded-lg bg-[#0b0e14] border border-white/15 px-2.5 py-1.5 font-mono text-sm text-white"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] text-slate-400 mb-1">Sản lượng/giờ</label>
                      <input
                        type="number"
                        min={0}
                        value={res.rate}
                        onChange={(e) => {
                          const v = Math.max(0, Number(e.target.value) || 0);
                          setConLon((prev) => prev.map((x, i) => (i === idx ? { ...x, rate: v } : x)));
                        }}
                        className="w-full rounded-lg bg-[#0b0e14] border border-white/15 px-2.5 py-1.5 font-mono text-sm text-white"
                      />
                    </div>
                    <div className="sm:col-span-4 flex items-center justify-between sm:justify-end gap-4">
                      <div className="text-right">
                        <div className="text-[11px] text-slate-400">Thời gian đợi</div>
                        <div className="font-mono font-bold text-emerald-400">
                          {res.rate > 0 ? `${hours.toFixed(2)} giờ (${mins} phút)` : 'Nhập sản lượng'}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Chieu Tai */}
      {selectedEvent === 'chieu-tai' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 rounded-2xl border border-white/10 bg-[#121722]/90 p-5 space-y-4">
            <div className="flex justify-between items-center gap-2">
              <h2 className="font-semibold text-white">Tính Điểm Chiêu Tài</h2>
              <div className="flex items-center gap-2.5">
                <span className="font-mono font-bold text-amber-400 text-lg">{ctTotal.toLocaleString()} đ</span>
                <ResetBtn onClick={() => setCtItems((prev) => prev.map((x) => ({ ...x, qty: 0 })))} />
              </div>
            </div>
            {ctItems.map((item, idx) => (
              <div
                key={item.name}
                className="flex items-center justify-between gap-2 rounded-xl bg-black/30 border border-white/8 px-3.5 py-2.5"
              >
                <div>
                  <span className="text-sm font-medium text-white">{item.name}</span>
                  <span className="text-xs text-slate-400 ml-2">({item.pts}đ)</span>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={0}
                    value={item.qty}
                    onChange={(e) => {
                      const v = Math.max(0, Number(e.target.value) || 0);
                      setCtItems((prev) => prev.map((x, i) => (i === idx ? { ...x, qty: v } : x)));
                    }}
                    className="w-24 rounded-lg bg-[#0b0e14] border border-white/15 px-2.5 py-1 text-right font-mono text-sm text-white"
                  />
                  <span className="w-20 text-right font-mono font-semibold text-emerald-400">
                    {(item.qty * item.pts).toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
            <div className="rounded-xl bg-purple-500/10 border border-purple-500/25 p-3 text-xs text-purple-200">
              💡 <strong>Ghi chú mốc Tím:</strong> Ngày 1 = 90k • Ngày 2 = 180k • Ngày 3 = 270k
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-white/10 bg-[#121722]/90 p-4">
            <div className="flex justify-between items-center mb-3">
              <span className="text-sm font-semibold text-white">Ảnh Tham Khảo Chiêu Tài</span>
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <ZoomIn className="w-3.5 h-3.5" /> Nhấn để phóng to
              </span>
            </div>
            <button
              onClick={() => onOpenImage([{ file: '/images/image2.jpg', title: 'Chiêu Tài' }], 0)}
              className="block w-full overflow-hidden rounded-xl border border-white/10 hover:border-amber-400/50 transition cursor-pointer"
            >
              <img src="/images/image2.jpg" alt="Chiêu Tài" className="w-full h-auto" />
            </button>
          </div>
        </div>
      )}

      {/* That Tich */}
      {selectedEvent === 'that-tich' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-white/10 bg-[#121722]/90 p-5 space-y-4">
            <div className="flex justify-between items-center gap-2">
              <h2 className="font-semibold text-white">Tính Điểm Thất Tịch</h2>
              <div className="flex items-center gap-2.5">
                <span className="font-mono font-bold text-amber-400 text-lg">
                  {(ttTim * 10 + ttCam * 20).toLocaleString()} đ
                </span>
                <ResetBtn
                  onClick={() => {
                    setTtTim(0);
                    setTtCam(0);
                  }}
                />
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-xl bg-black/30 border border-white/8 px-3.5 py-2.5">
                <span className="text-sm text-purple-300 font-medium">Tím (10 điểm)</span>
                <input
                  type="number"
                  min={0}
                  value={ttTim}
                  onChange={(e) => setTtTim(Math.max(0, Number(e.target.value) || 0))}
                  className="w-24 rounded-lg bg-[#0b0e14] border border-white/15 px-2.5 py-1 text-right font-mono text-sm text-white"
                />
              </div>
              <div className="flex items-center justify-between rounded-xl bg-black/30 border border-white/8 px-3.5 py-2.5">
                <span className="text-sm text-amber-300 font-medium">Cam (20 điểm)</span>
                <input
                  type="number"
                  min={0}
                  value={ttCam}
                  onChange={(e) => setTtCam(Math.max(0, Number(e.target.value) || 0))}
                  className="w-24 rounded-lg bg-[#0b0e14] border border-white/15 px-2.5 py-1 text-right font-mono text-sm text-white"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#121722]/90 p-5 space-y-3">
            <h2 className="font-semibold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              Điểm Danh & Gói Thất Tịch
            </h2>
            <div className="text-sm text-slate-300 space-y-1.5">
              <div>• Điểm danh 5 ngày: 3/ngày × 5 = <strong className="text-emerald-400">15</strong></div>
              <div>• Gói cơ bản: <strong className="text-amber-300">36</strong> (Tổng điểm danh + gói = <strong>51</strong>)</div>
              <div>• Các gói mở rộng: <strong className="text-amber-300">128</strong> / <strong className="text-amber-300">196</strong></div>
            </div>
          </div>
        </div>
      )}

      {/* Ev Sinh Nhat */}
      {selectedEvent === 'sinh-nhat' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#121722]/90 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-semibold text-white">Gói Shop Trấn Yêu Đồ</h2>
                <ResetBtn onClick={() => setSnPacks((prev) => prev.map((p) => ({ ...p, qty: 0 })))} />
              </div>
              {snPacks.map((p, idx) => (
                <div
                  key={p.lb}
                  className="flex items-center justify-between gap-2 rounded-xl bg-black/30 border border-white/8 px-3.5 py-2.5"
                >
                  <div>
                    <div className="text-sm font-medium text-white">Gói {p.lb} Lục Bảo</div>
                    <div className="text-xs text-slate-400">
                      {p.tran} Trấn yêu đồ / gói • Tối đa {p.maxQty} gói
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      min={0}
                      max={p.maxQty}
                      value={p.qty}
                      onChange={(e) => {
                        const v = Math.min(p.maxQty, Math.max(0, Number(e.target.value) || 0));
                        setSnPacks((prev) => prev.map((x, i) => (i === idx ? { ...x, qty: v } : x)));
                      }}
                      className="w-16 rounded-lg bg-[#0b0e14] border border-white/15 px-2 py-1 text-center font-mono text-sm text-white"
                    />
                    <span className="w-16 text-right font-mono text-xs text-amber-300">
                      {(p.lb * p.qty).toLocaleString()} lb
                    </span>
                    <span className="w-18 text-right font-mono text-xs font-semibold text-emerald-400">
                      {p.tran * p.qty} trấn
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-5 space-y-4 self-start">
              {/* Free & Pass & Ca chep */}
              <div className="rounded-2xl border border-white/10 bg-[#121722]/90 p-4 sm:p-5 space-y-2.5">
                <h2 className="font-semibold text-white text-sm">Free • Pass Sinh Nhật • Cá Chép</h2>
                <label className="flex items-center justify-between rounded-xl bg-black/30 border border-white/8 px-3 py-2 cursor-pointer">
                  <span className="flex items-center gap-2 text-xs sm:text-sm text-slate-200">
                    <input
                      type="checkbox"
                      checked={snGhepTranh}
                      onChange={(e) => setSnGhepTranh(e.target.checked)}
                      className="accent-amber-500 w-4 h-4"
                    />
                    Ghép tranh (Free)
                  </span>
                  <span className="font-mono text-xs font-semibold text-emerald-400">+11 trấn</span>
                </label>
                <label className="flex items-center justify-between rounded-xl bg-black/30 border border-white/8 px-3 py-2 cursor-pointer">
                  <span className="flex items-center gap-2 text-xs sm:text-sm text-slate-200">
                    <input
                      type="checkbox"
                      checked={snBatGioi}
                      onChange={(e) => setSnBatGioi(e.target.checked)}
                      className="accent-amber-500 w-4 h-4"
                    />
                    Bát Giới (Free)
                  </span>
                  <span className="font-mono text-xs font-semibold text-emerald-400">+24 trấn</span>
                </label>
                <label className="flex items-center justify-between rounded-xl bg-black/30 border border-white/8 px-3 py-2 cursor-pointer">
                  <span className="flex items-center gap-2 text-xs sm:text-sm text-slate-200">
                    <input
                      type="checkbox"
                      checked={snFreeShop}
                      onChange={(e) => setSnFreeShop(e.target.checked)}
                      className="accent-amber-500 w-4 h-4"
                    />
                    Free shop
                  </span>
                  <span className="font-mono text-xs font-semibold text-emerald-400">+8 trấn</span>
                </label>
                <label className="flex items-center justify-between rounded-xl bg-black/30 border border-white/8 px-3 py-2 cursor-pointer">
                  <span className="flex items-center gap-2 text-xs sm:text-sm text-slate-200">
                    <input
                      type="checkbox"
                      checked={snPassFree}
                      onChange={(e) => setSnPassFree(e.target.checked)}
                      className="accent-amber-500 w-4 h-4"
                    />
                    Pass sinh nhật (Free)
                  </span>
                  <span className="font-mono text-xs font-semibold text-emerald-400">+27 trấn</span>
                </label>
                <label className="flex items-start justify-between gap-2 rounded-xl bg-black/30 border border-white/8 px-3 py-2 cursor-pointer">
                  <span className="flex items-start gap-2 text-xs sm:text-sm text-slate-200">
                    <input
                      type="checkbox"
                      checked={snPass328}
                      onChange={(e) => setSnPass328(e.target.checked)}
                      className="accent-amber-500 w-4 h-4 mt-0.5"
                    />
                    <span>
                      Pass sinh nhật (328 lb)
                      <span className="block text-[11px] text-amber-300">
                        Kèm skin 328lb, khung, danh hiệu
                      </span>
                    </span>
                  </span>
                  <span className="font-mono text-xs font-semibold text-emerald-400 shrink-0">+28 trấn</span>
                </label>
                <label className="flex items-center justify-between rounded-xl bg-black/30 border border-white/8 px-3 py-2 cursor-pointer">
                  <span className="flex items-center gap-2 text-xs sm:text-sm text-slate-200">
                    <input
                      type="checkbox"
                      checked={snCaChep}
                      onChange={(e) => setSnCaChep(e.target.checked)}
                      className="accent-amber-500 w-4 h-4"
                    />
                    Cá chép hàng ngày (48 lb)
                  </span>
                  <span className="font-mono text-xs font-semibold text-emerald-400">+16 trấn</span>
                </label>
              </div>

              {/* Total Summary */}
              <div className="rounded-2xl border border-amber-500/25 bg-[#121722]/95 p-4 sm:p-5 space-y-3">
                <h2 className="font-semibold text-amber-300 text-sm">Tổng Kết Ev Sinh Nhật</h2>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-amber-500/12 border border-amber-500/30 p-3 text-center">
                    <div className="text-xs text-slate-400">Tổng Lục Bảo</div>
                    <div className="text-2xl font-bold text-amber-400 font-mono">
                      {snSummary.lb.toLocaleString()}
                    </div>
                  </div>
                  <div className="rounded-xl bg-emerald-500/12 border border-emerald-500/30 p-3 text-center">
                    <div className="text-xs text-slate-400">Tổng Trấn Yêu Đồ</div>
                    <div className="text-2xl font-bold text-emerald-400 font-mono">
                      {snSummary.tran.toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {EV_SINH_NHAT_IMAGES.map((img, idx) => (
              <button
                key={img.file}
                onClick={() => onOpenImage(EV_SINH_NHAT_IMAGES, idx)}
                className="group overflow-hidden rounded-xl border border-white/10 bg-[#121722] hover:border-amber-400/50 transition text-left cursor-pointer"
              >
                <div className="aspect-[4/3] overflow-hidden bg-black/40">
                  <img
                    src={img.file}
                    alt={img.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition"
                  />
                </div>
                <div className="px-3 py-2 flex items-center justify-between text-xs text-slate-200">
                  <span>{img.title}</span>
                  <ZoomIn className="w-3.5 h-3.5 text-amber-400" />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Tha Cau Linh Xuyen */}
      {selectedEvent === 'tha-cau' && (
        <div className="space-y-5">
          {/* Overview */}
          <div className="rounded-2xl border border-white/10 bg-[#121722]/90 p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-sky-400" />
              <h2 className="font-semibold text-white text-base">Tổng Quan Sự Kiện Thả Câu Linh Xuyên</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl bg-black/30 border border-white/8 p-3.5">
                <div className="text-xs text-slate-400">Thời gian</div>
                <div className="text-sm font-semibold text-amber-300 mt-1">
                  7 ngày (ngày cuối đổi quà)
                </div>
              </div>
              <div className="rounded-xl bg-black/30 border border-white/8 p-3.5">
                <div className="text-xs text-slate-400">Lịch câu cá mập</div>
                <div className="text-sm font-semibold text-emerald-300 mt-1">
                  Ngày thứ 2, 4, 6 của sự kiện
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-sky-500/25 bg-sky-500/8 p-3.5 text-xs text-sky-200 flex items-start gap-2.5 leading-relaxed">
              <Info className="w-4 h-4 shrink-0 mt-0.5 text-sky-400" />
              <div>
                <strong>Ví dụ:</strong> Ngày <strong>1 tháng 12</strong> bắt đầu sự kiện, thì ngày{' '}
                <strong>2</strong>, ngày <strong>4</strong>, ngày <strong>6</strong> tháng 12 sẽ có câu cá mập (ngày{' '}
                <strong>7</strong> là ngày cuối đổi quà).
              </div>
            </div>
          </div>

          {/* Tha Cau Linh Xuyen Images */}
          <div className="rounded-2xl border border-white/10 bg-[#121722]/90 p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-white">
                Hình Ảnh Tham Khảo Thả Câu Linh Xuyên ({THA_CAU_IMAGES.length} ảnh)
              </span>
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <ZoomIn className="w-3.5 h-3.5" /> Nhấn để xem full
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {THA_CAU_IMAGES.map((img, idx) => (
                <button
                  key={img.file}
                  onClick={() => onOpenImage(THA_CAU_IMAGES, idx)}
                  className="group overflow-hidden rounded-xl border border-white/10 bg-black/30 hover:border-amber-400/50 transition text-left cursor-pointer"
                >
                  <div className="aspect-[16/9] overflow-hidden bg-black/40">
                    <img
                      src={img.file}
                      alt={img.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition duration-300"
                    />
                  </div>
                  <div className="px-3 py-2 flex items-center justify-between text-xs text-slate-200 border-t border-white/8">
                    <span>{img.title}</span>
                    <ZoomIn className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Cuu U */}
      {selectedEvent === 'cuu-u' && (
        <div className="space-y-4">
          <div className="text-sm text-slate-400">
            Thư viện {CUU_U_IMAGES.length} ảnh hướng dẫn Cửu U Mùa 1. Nhấn vào bất kỳ ảnh nào để phóng to và chuyển ảnh.
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {CUU_U_IMAGES.map((img, idx) => (
              <button
                key={img.file}
                onClick={() => onOpenImage(CUU_U_IMAGES, idx)}
                className="group relative overflow-hidden rounded-xl border border-white/10 bg-[#121722] hover:border-amber-400/50 transition text-left cursor-pointer"
              >
                <div className="aspect-[4/3] overflow-hidden bg-black/40">
                  <img
                    src={img.file}
                    alt={img.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                </div>
                <div className="px-3 py-2 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-200 truncate">{img.title}</span>
                  <ZoomIn className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
