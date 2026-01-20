import { useState, useEffect } from 'react';
import { Clock, Copy, RefreshCw, Trash2, ArrowRight } from 'lucide-react';

export default function App() {
  const [inputVal, setInputVal] = useState<string>('');
  const [unit, setUnit] = useState<string>('auto'); // auto, sec, ms, us, ns
  const [utcResult, setUtcResult] = useState<string>('---');
  const [localResult, setLocalResult] = useState<string>('---');
  const [detectedUnit, setDetectedUnit] = useState<string>('');

  // Example from prompt: 1748937231886429 (us) or 1768886951.242223945 (float sec)

  const convertTime = (val: string, selectedUnit: string) => {
    if (!val || val.trim() === '') {
      setUtcResult('---');
      setLocalResult('---');
      setDetectedUnit('');
      return;
    }

    // Check if it is a valid number loosely
    if (isNaN(Number(val))) {
      setUtcResult('Invalid Number');
      setLocalResult('Invalid Number');
      setDetectedUnit('');
      return;
    }

    let msVal: number = 0;
    let usedUnit = selectedUnit;

    // 小数点が含まれている場合は、秒(float)として扱う
    if (val.includes('.')) {
      if (selectedUnit === 'auto') {
        usedUnit = 'sec';
        setDetectedUnit('sec');
      } else {
        setDetectedUnit(''); // Manual override
      }

      // 浮動小数点の場合は Number型で計算（ミリ秒精度まで取得）
      // 例: 1768886951.242... -> 1768886951242
      if (usedUnit === 'sec') {
        msVal = Math.floor(Number(val) * 1000);
      } else if (usedUnit === 'ms') {
        msVal = Math.floor(Number(val));
      } else if (usedUnit === 'us') {
        msVal = Math.floor(Number(val) / 1000);
      } else if (usedUnit === 'ns') {
        msVal = Math.floor(Number(val) / 1000000);
      }

    } else {
      // 整数の場合は BigInt で精度を保ちつつ処理
      let bigVal: bigint;
      try {
        bigVal = BigInt(val);
      } catch (e) {
        setUtcResult('Invalid Number');
        return;
      }

      if (selectedUnit === 'auto') {
        const len = val.toString().length;
        if (len <= 11) {
          usedUnit = 'sec';
          msVal = Number(bigVal) * 1000;
        } else if (len <= 14) {
          usedUnit = 'ms';
          msVal = Number(bigVal);
        } else if (len <= 17) {
          usedUnit = 'us';
          msVal = Number(bigVal / BigInt(1000));
        } else {
          usedUnit = 'ns';
          msVal = Number(bigVal / BigInt(1000000));
        }
        setDetectedUnit(usedUnit);
      } else {
        setDetectedUnit(''); // Manual override active
        if (selectedUnit === 'sec') msVal = Number(bigVal) * 1000;
        else if (selectedUnit === 'ms') msVal = Number(bigVal);
        else if (selectedUnit === 'us') msVal = Number(bigVal / BigInt(1000));
        else if (selectedUnit === 'ns') msVal = Number(bigVal / BigInt(1000000));
      }
    }

    const date = new Date(msVal);
    
    // Validate Date
    if (isNaN(date.getTime())) {
      setUtcResult('Invalid Date');
      setLocalResult('Invalid Date');
      return;
    }

    // Format: yyyy/mm/dd hh:mm:ss.SSS (ミリ秒まで表示すると分かりやすいかもですが、まずは元の形式で)
    const format = (d: Date, isUtc: boolean) => {
      const year = isUtc ? d.getUTCFullYear() : d.getFullYear();
      const month = String((isUtc ? d.getUTCMonth() : d.getMonth()) + 1).padStart(2, '0');
      const day = String(isUtc ? d.getUTCDate() : d.getDate()).padStart(2, '0');
      const hours = String(isUtc ? d.getUTCHours() : d.getHours()).padStart(2, '0');
      const mins = String(isUtc ? d.getUTCMinutes() : d.getMinutes()).padStart(2, '0');
      const secs = String(isUtc ? d.getUTCSeconds() : d.getSeconds()).padStart(2, '0');
      return `${year}/${month}/${day} ${hours}:${mins}:${secs}`;
    };

    setUtcResult(format(date, true));
    setLocalResult(format(date, false));
  };

  useEffect(() => {
    convertTime(inputVal.trim(), unit);
  }, [inputVal, unit]);

  const handleSetNow = () => {
    // Set current timestamp in seconds for simplicity
    const now = Math.floor(Date.now() / 1000);
    setInputVal(now.toString());
    setUnit('auto');
  };

  const copyToClipboard = (text: string) => {
    if (text === '---' || text.includes('Invalid')) return;
    const textArea = document.createElement("textarea");
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-lg bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden">
        
        {/* Header */}
        <div className="bg-indigo-600 p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Clock className="text-white w-6 h-6" />
            <h1 className="text-xl font-bold text-white">UNIX Time Converter</h1>
          </div>
          <div className="text-indigo-200 text-xs font-mono">UTC / Local</div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">

          {/* Input Section */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-600">
              UNIX Timestamp
            </label>
            <div className="relative">
              <input
                type="text" 
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder="例: 1748937231 または 1748937231.123"
                className="w-full pl-4 pr-24 py-3 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition font-mono text-lg"
              />
              <div className="absolute right-2 top-2 flex gap-1">
                <button 
                  onClick={() => setInputVal('')}
                  className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition"
                  title="Clear"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button 
                  onClick={handleSetNow}
                  className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition"
                  title="Current Time (Now)"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Unit Selection */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="block text-sm font-medium text-slate-600">Input Unit</label>
              {detectedUnit && unit === 'auto' && (
                <span className="text-xs text-emerald-600 font-medium bg-emerald-50 px-2 py-0.5 rounded-full animate-pulse">
                  Detected: {detectedUnit === 'sec' ? 'Seconds' : detectedUnit === 'ms' ? 'Milliseconds' : detectedUnit === 'us' ? 'Microseconds' : 'Nanoseconds'}
                </span>
              )}
            </div>
            <div className="grid grid-cols-5 gap-2">
              {[
                { id: 'auto', label: 'Auto' },
                { id: 'sec', label: 'sec' },
                { id: 'ms', label: 'ms' },
                { id: 'us', label: 'μs' },
                { id: 'ns', label: 'ns' },
              ].map((u) => (
                <button
                  key={u.id}
                  onClick={() => setUnit(u.id)}
                  className={`py-1.5 text-sm font-medium rounded-md border transition-all ${
                    unit === u.id
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
                  }`}
                >
                  {u.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-center">
            <ArrowRight className="text-slate-300 w-6 h-6 transform rotate-90 md:rotate-90" />
          </div>

          {/* Results Section */}
          <div className="bg-slate-50 rounded-lg p-5 border border-slate-200 space-y-4">
            
            {/* UTC Result */}
            <div>
              <div className="flex justify-between items-end mb-1">
                <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">UTC Time</span>
                <button 
                  onClick={() => copyToClipboard(utcResult)}
                  className="text-xs text-slate-400 hover:text-indigo-600 flex items-center gap-1 transition"
                >
                  <Copy className="w-3 h-3" /> Copy
                </button>
              </div>
              <div className="font-mono text-2xl font-bold text-slate-800 break-all">
                {utcResult}
              </div>
            </div>

            <div className="h-px bg-slate-200 w-full"></div>

            {/* Local Result */}
            <div>
              <div className="flex justify-between items-end mb-1">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Your Local Time</span>
                <button 
                  onClick={() => copyToClipboard(localResult)}
                  className="text-xs text-slate-400 hover:text-indigo-600 flex items-center gap-1 transition"
                >
                  <Copy className="w-3 h-3" /> Copy
                </button>
              </div>
              <div className="font-mono text-lg text-slate-600 break-all">
                {localResult}
              </div>
            </div>

          </div>

          {/* Footer Note */}
          <div className="text-xs text-slate-400 text-center">
            Supports Seconds (Decimal/Int), ms, μs, and ns.
          </div>

        </div>
      </div>
    </div>
  );
}
