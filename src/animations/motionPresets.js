/** Presentation contracts. Every transient returns to its underlying DOM state. */
export const motionPresets = Object.freeze({
  quick: { duration:150, easing:'cubic-bezier(.2,.8,.2,1)', start:0, end:'rest', skippable:true, interruptible:true },
  normal: { duration:480, easing:'cubic-bezier(.22,1,.36,1)', start:0, end:'rest', skippable:true, interruptible:true },
  dramatic: { duration:1100, easing:'cubic-bezier(.16,1,.3,1)', start:0, end:'rest', skippable:true, interruptible:true },
  ultimate: { duration:1850, easing:'cubic-bezier(.65,0,.25,1)', start:0, end:'rest', skippable:true, interruptible:true },
  impact: { duration:340, easing:'cubic-bezier(.08,.9,.2,1)', start:0, end:'rest', skippable:true, interruptible:true },
});
