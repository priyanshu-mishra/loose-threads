/** Everything a post may use by name, e.g. <PromptRates />. Add a figure: put it in src/figures, then list it here. */
import { BaselZones, HiddenLoss, PromptRates, SwingMs, TailMeasures } from '../figures/figures.tsx';
import { Horizons, FaithfulRates, HalfTheTime } from '../figures/ai.tsx';
import { Lives, ShelfTest } from '../figures/more.tsx';
import Figure from './Figure.astro';
import RsiGap from './RsiGap.astro';
import Reliability from './Reliability.astro';
import BacktestChart from './BacktestChart.astro';
import KupiecWidget from './KupiecWidget.astro';
import ChristoffersenWidget from './ChristoffersenWidget.astro';
import BaselWidget from './BaselWidget.astro';
import FifthsSpiral from './FifthsSpiral.astro';
import Beats from './Beats.astro';
import Renewal from './Renewal.astro';
import Attempts from './Attempts.astro';
import Trifecta from './Trifecta.astro';
import WhoPays from './WhoPays.astro';
export const figures = { BaselZones, HiddenLoss, PromptRates, SwingMs, TailMeasures, Horizons, FaithfulRates, HalfTheTime, Figure, RsiGap, Reliability, BacktestChart, KupiecWidget, ChristoffersenWidget, BaselWidget, Lives, ShelfTest, FifthsSpiral, Beats, Renewal, Attempts, Trifecta, WhoPays };
