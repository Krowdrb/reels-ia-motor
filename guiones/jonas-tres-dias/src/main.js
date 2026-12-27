import {shots,DUR} from './shots.js';
window.DUR=DUR;window.render=t=>shots(Math.min(t,DUR-1e-3));window.READY=true;   // sin fundido de entrada: el primer cuadro ya se ve claro
