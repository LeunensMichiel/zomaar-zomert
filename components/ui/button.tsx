"use client";

import { cn } from "@lib/utils";
import {
  type ComponentPropsWithoutRef,
  type ElementType,
  type ReactNode,
} from "react";
import { tv, type VariantProps } from "tailwind-variants";

import { Spinner } from "./spinner";

export const buttonVariants = tv({
  base: [
    "relative inline-flex cursor-pointer items-center justify-center gap-2",
    "font-display font-bold uppercase leading-none",
    "border-2 border-transparent",
    "transition-[background,border,color] duration-200",
    "focus-visible:outline-none",
    "aria-disabled:cursor-default aria-disabled:opacity-60 aria-disabled:pointer-events-none",
  ],
  variants: {
    variant: {
      default:
        "bg-gray-200 border-gray-200 text-gray-900 hover:bg-gray-300 hover:border-gray-300 active:bg-gray-400 active:border-gray-400",
      brand:
        "bg-brand-500 border-gray-900 text-white hover:bg-brand-600 active:bg-brand-700",
      accent:
        "bg-yellow-400 border-gray-900 text-gray-900 hover:bg-yellow-300 active:bg-yellow-500",
      sky: "bg-blue-500 border-gray-900 text-white hover:bg-blue-400 active:bg-blue-700",
      ink: "bg-gray-900 border-gray-900 text-yellow-300 hover:bg-gray-800 active:bg-black",
      "winter-purple":
        "bg-winter-purple border-gray-900 text-gray-900 hover:bg-[color-mix(in_srgb,var(--color-winter-purple),white_20%)] active:bg-[color-mix(in_srgb,var(--color-winter-purple),white_35%)]",
      "winter-turquoise":
        "bg-winter-turquoise border-gray-900 text-gray-900 hover:bg-[color-mix(in_srgb,var(--color-winter-turquoise),white_20%)] active:bg-[color-mix(in_srgb,var(--color-winter-turquoise),white_35%)]",
    },
    size: {
      xs: "text-xs px-4 py-2",
      sm: "text-sm px-4 py-2",
      md: "text-base px-4 py-3 md:text-2xl lg:text-3xl xxl:text-4xl border-0",
      lg: "text-lg px-5 py-3 [&_svg]:h-6 [&_svg]:w-6",
      xl: "min-w-60 text-lg px-5 py-4 md:text-3xl md:py-5 lg:text-2xl xxl:text-4xl [&_svg]:h-6 [&_svg]:w-6",
      "2xl":
        "text-2xl px-6 py-4 md:text-4xl lg:text-5xl [&_svg]:h-7 [&_svg]:w-7 md:[&_svg]:h-9 md:[&_svg]:w-9",
    },
    sticker: {
      true: "shadow-sticker-sm md:shadow-sticker hover:-translate-y-0.5 hover:[--sticker-y:8px] active:translate-y-0.5 active:[--sticker-y:2px] transition-all",
    },
    shape: {
      default: "rounded-none text-left",
      circular: "rounded-full justify-center p-3",
      squared: "rounded-none justify-center p-3",
      rounded: "rounded-sm justify-center",
    },
    stretched: {
      true: "w-full",
    },
    loading: {
      true: "pointer-events-none select-none",
    },
  },
  defaultVariants: {
    variant: "default",
    size: "md",
    shape: "default",
  },
});

type ButtonOwnProps = {
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  fullWidth?: boolean;
  loading?: boolean;
  circular?: boolean;
  squared?: boolean;
  disabled?: boolean;
  children?: ReactNode;
  className?: string;
} & VariantProps<typeof buttonVariants>;

export type ButtonProps<C extends ElementType = "button"> = {
  as?: C;
} & ButtonOwnProps &
  Omit<ComponentPropsWithoutRef<C>, keyof ButtonOwnProps | "as">;

export function Button<C extends ElementType = "button">({
  as,
  variant,
  size,
  stretched,
  shape,
  circular,
  squared,
  sticker,
  loading,
  iconLeft,
  iconRight,
  className,
  children,
  disabled,
  fullWidth = false,
  ...rest
}: ButtonProps<C>) {
  const Component: ElementType = as ?? "button";
  const resolvedShape =
    shape ??
    (circular && children
      ? "rounded"
      : circular
        ? "circular"
        : squared
          ? "squared"
          : "default");

  // `disabled` is only valid on <button>; on other elements, tabIndex={-1}
  // removes it from tab order instead when disabled.
  const isNativeButton = Component === "button";
  return (
    <Component
      className={cn(
        buttonVariants({
          variant,
          size,
          stretched,
          shape: resolvedShape,
          sticker,
          loading,
        }),
        fullWidth && "w-full",
        className,
      )}
      aria-disabled={disabled}
      {...(isNativeButton ? { disabled } : {})}
      {...(disabled ? { tabIndex: -1 } : {})}
      {...rest}
    >
      {(loading || iconLeft) && (
        <span className="inline-flex items-center justify-center">
          {loading ? <Spinner size="sm" /> : iconLeft}
        </span>
      )}
      {children}
      {iconRight && (
        <span
          className={cn(
            "inline-flex items-center justify-center",
            fullWidth && "ml-auto",
          )}
        >
          {iconRight}
        </span>
      )}
    </Component>
  );
}
