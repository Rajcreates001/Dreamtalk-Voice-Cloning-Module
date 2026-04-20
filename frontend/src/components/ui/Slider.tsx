import * as React from "react";
import { cn } from "@/lib/utils";

export interface SliderProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  value: number;
}

const Slider = React.forwardRef<HTMLInputElement, SliderProps>(
  ({ className, label, value, ...props }, ref) => {
    return (
      <div className="space-y-2 w-full">
        <div className="flex justify-between items-center">
          {label && <label className="text-sm font-medium text-slate-700">{label}</label>}
          <span className="text-xs font-mono text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">{value.toFixed(1)}</span>
        </div>
        <input
          type="range"
          ref={ref}
          className={cn(
            "w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2",
            className
          )}
          value={value}
          {...props}
        />
      </div>
    );
  }
);
Slider.displayName = "Slider";

export { Slider };
