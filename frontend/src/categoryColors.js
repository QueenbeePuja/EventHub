export const categoryColors = {
  concert: {
    card: "bg-[#FFCED8]",
    accent: "bg-white/60 text-[#914D60]",
    text: "text-[#713B53]",
  },
  theatre: {
    card: "bg-[#FFDDDD]",
    accent: "bg-white/60 text-[#914D60]",
    text: "text-[#713B53]",
  },
  conference: {
    card: "bg-[#FFF4DE]",
    accent: "bg-white/60 text-[#896A37]",
    text: "text-[#70552D]",
  },
  sports: {
    card: "bg-[#FFE8C4]",
    accent: "bg-white/60 text-[#94602D]",
    text: "text-[#76502B]",
  },
};

// Used for any category that is not listed above.
export const defaultColors = {
  card: "bg-[#FFDDDD]",
  accent: "bg-white/60 text-[#914D60]",
  text: "text-[#713B53]",
};

export function getCategoryColors(category) {
  return categoryColors[category?.trim().toLowerCase()] || defaultColors;
}
