// src/components/ui/label.jsx
import * as React from "react";
import { cn } from "@/lib/utils";

const Label = React.forwardRef(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn("text-sm font-medium leading-none text-slate-700 block mb-2", className)}
    {...props}
  />
));
Label.displayName = "Label";

export { Label };