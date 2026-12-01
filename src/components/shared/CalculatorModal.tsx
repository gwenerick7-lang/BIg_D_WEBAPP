import React, { useState } from 'react';
import { Delete, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export const CalculatorModal: React.FC = () => {
  const { isCalculatorOpen, setIsCalculatorOpen } = useStore();
  const [expression, setExpression] = useState('850 + 400');
  const [display, setDisplay] = useState('1,250');
  const [currentInput, setCurrentInput] = useState('1250');
  const [prevValue, setPrevValue] = useState<number | null>(null);
  const [operator, setOperator] = useState<string | null>(null);
  const [resetNext, setResetNext] = useState(true);

  if (!isCalculatorOpen) return null;

  const formatNum = (raw: string) => {
    const n = Number(raw);
    if (Number.isNaN(n)) return raw;
    if (raw.endsWith('.')) return `${n.toLocaleString()}.`;
    return n.toLocaleString('en-US', { maximumFractionDigits: 6 });
  };

  const handleDigit = (d: string) => {
    if (resetNext) {
      const val = d === '.' ? '0.' : d;
      setCurrentInput(val);
      setDisplay(formatNum(val));
      setResetNext(false);
      return;
    }
    if (d === '.' && currentInput.includes('.')) return;
    const next = currentInput === '0' && d !== '.' ? d : currentInput + d;
    setCurrentInput(next);
    setDisplay(formatNum(next));
  };

  const compute = (a: number, b: number, op: string) => {
    if (op === '+') return a + b;
    if (op === '−') return a - b;
    if (op === '×') return a * b;
    if (op === '÷') return b === 0 ? 0 : a / b;
    return b;
  };

  const handleOperator = (op: string) => {
    const cur = parseFloat(currentInput) || 0;
    if (prevValue !== null && operator && !resetNext) {
      const res = compute(prevValue, cur, operator);
      setPrevValue(res);
      setCurrentInput(String(res));
      setDisplay(formatNum(String(res)));
      setExpression(`${formatNum(String(res))} ${op}`);
    } else {
      setPrevValue(cur);
      setExpression(`${formatNum(String(cur))} ${op}`);
    }
    setOperator(op);
    setResetNext(true);
  };

  const handleEquals = () => {
    if (prevValue === null || !operator) return;
    const cur = parseFloat(currentInput) || 0;
    const res = compute(prevValue, cur, operator);
    setExpression(`${formatNum(String(prevValue))} ${operator} ${formatNum(String(cur))}`);
    setCurrentInput(String(res));
    setDisplay(formatNum(String(res)));
    setPrevValue(null);
    setOperator(null);
    setResetNext(true);
  };

  const handleClear = () => {
    setExpression('');
    setCurrentInput('0');
    setDisplay('0');
    setPrevValue(null);
    setOperator(null);
    setResetNext(false);
  };

  const handleToggleSign = () => {
    const cur = (parseFloat(currentInput) || 0) * -1;
    setCurrentInput(String(cur));
    setDisplay(formatNum(String(cur)));
  };

  const handlePercent = () => {
    const cur = (parseFloat(currentInput) || 0) / 100;
    setCurrentInput(String(cur));
    setDisplay(formatNum(String(cur)));
  };

  const handleBackspace = () => {
    if (resetNext) return;
    const next = currentInput.length > 1 ? currentInput.slice(0, -1) : '0';
    setCurrentInput(next);
    setDisplay(formatNum(next));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:justify-end sm:p-6 bg-black/50 backdrop-blur-[2px]"
      onClick={() => setIsCalculatorOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:w-[336px] rounded-t-3xl sm:rounded-3xl bd-card shadow-2xl p-5 space-y-4 sm:mr-14 sm:mb-10"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg font-extrabold">Calculator</h3>
          <button
            type="button"
            onClick={() => setIsCalculatorOpen(false)}
            className="w-8 h-8 rounded-full bd-inset flex items-center justify-center bd-text-muted hover:text-amber-400 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Display Screen */}
        <div className="rounded-2xl bd-inset px-4 py-4 text-right space-y-1">
          <p className="text-xs font-mono-num bd-text-muted min-h-[16px]">{expression}</p>
          <p className="text-3xl font-mono-num font-extrabold tracking-tight truncate">{display}</p>
        </div>

        {/* 5x4 Keypad */}
        <div className="grid grid-cols-4 gap-2.5 font-mono-num text-base font-bold">
          <button
            type="button"
            onClick={handleClear}
            className="h-12 rounded-2xl bd-badge-amber flex items-center justify-center cursor-pointer"
          >
            AC
          </button>
          <button
            type="button"
            onClick={handleToggleSign}
            className="h-12 rounded-2xl bd-badge-amber flex items-center justify-center cursor-pointer"
          >
            ±
          </button>
          <button
            type="button"
            onClick={handlePercent}
            className="h-12 rounded-2xl bd-badge-amber flex items-center justify-center cursor-pointer"
          >
            %
          </button>
          <button
            type="button"
            onClick={() => handleOperator('÷')}
            className="h-12 rounded-2xl bd-badge-emerald flex items-center justify-center text-lg cursor-pointer"
          >
            ÷
          </button>

          {['7', '8', '9'].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => handleDigit(n)}
              className="h-12 rounded-2xl bd-inset hover:border-amber-400/50 flex items-center justify-center cursor-pointer"
            >
              {n}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleOperator('×')}
            className="h-12 rounded-2xl bd-badge-emerald flex items-center justify-center text-lg cursor-pointer"
          >
            ×
          </button>

          {['4', '5', '6'].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => handleDigit(n)}
              className="h-12 rounded-2xl bd-inset hover:border-amber-400/50 flex items-center justify-center cursor-pointer"
            >
              {n}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleOperator('−')}
            className="h-12 rounded-2xl bd-badge-emerald flex items-center justify-center text-lg cursor-pointer"
          >
            −
          </button>

          {['1', '2', '3'].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => handleDigit(n)}
              className="h-12 rounded-2xl bd-inset hover:border-amber-400/50 flex items-center justify-center cursor-pointer"
            >
              {n}
            </button>
          ))}
          <button
            type="button"
            onClick={() => handleOperator('+')}
            className="h-12 rounded-2xl bd-badge-emerald flex items-center justify-center text-lg cursor-pointer"
          >
            +
          </button>

          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="h-12 rounded-2xl bd-inset hover:border-amber-400/50 flex items-center justify-center cursor-pointer"
          >
            0
          </button>
          <button
            type="button"
            onClick={() => handleDigit('.')}
            className="h-12 rounded-2xl bd-inset hover:border-amber-400/50 flex items-center justify-center cursor-pointer"
          >
            .
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            className="h-12 rounded-2xl bd-badge-emerald flex items-center justify-center cursor-pointer"
          >
            <Delete className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleEquals}
            className="h-12 rounded-2xl bg-amber-400 hover:bg-amber-300 text-zinc-950 flex items-center justify-center text-lg font-extrabold cursor-pointer"
          >
            =
          </button>
        </div>
      </div>
    </div>
  );
};
