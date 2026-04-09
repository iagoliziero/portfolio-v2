interface IText {
  children: React.ReactNode;
  colors?: "primary" | "secondary" | "foreground" | "mutedForeground";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const colorsClasses = {
  primary: "text-primary",
  secondary: "text-secondary",
  foreground: "text-foreground",
  mutedForeground: "text-muted-foreground",
};

const sizeClasses = {
  sm: "text-sm",
  md: "text-md",
  lg: "text-lg",
};
// Mesma coisa aqui, não sei se faz sentido um componente só pra retornar um texto com cores
// talvez fizesse mais sentido criar @utility ou @component no tailwind
export const Text = ({
  children,
  className,
  colors = "foreground",
  size = "md",
}: IText) => {
  const classes = `${colorsClasses[colors]} ${sizeClasses[size]} ${
    className || ""
  }`;

  return <p className={classes}>{children}</p>;
};
