import React, { useState } from "react";
import { motion } from "framer-motion";
import clsx from "clsx";
import { Eye, EyeOff } from "lucide-react";

const Input = ({
  label,
  type = "text",
  placeholder,
  value,
  onChange,
  error,
  disabled = false,
  required = false,
  icon,
  className,
  ...props
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const inputType = type === "password" && showPassword ? "text" : type;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className={clsx("relative w-full", className)}
    >
      {label && (
        <motion.label
          animate={{
            scale: isFocused || value ? 0.85 : 1,
            y: isFocused || value ? -12 : 0,
            color: error
              ? "#ef4444"
              : isFocused
              ? "rgb(59, 130, 246)" // blue-500
              : "#6b7280", // gray-500
          }}
          transition={{ duration: 0.2 }}
          className="absolute left-3 top-3 pointer-events-none font-medium origin-left z-10"
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </motion.label>
      )}

      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            {icon}
          </div>
        )}

        <motion.input
          type={inputType}
          value={value}
          onChange={onChange}
          placeholder={isFocused ? "" : placeholder}
          disabled={disabled}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          whileFocus={{ scale: 1.02 }}
          transition={{ type: "spring", stiffness: 250, damping: 25 }}
          className={clsx(
            "w-full px-4 py-3 bg-white dark:bg-gray-800 border-2 rounded-xl transition-all duration-200",
            "focus:outline-none focus:ring-4 focus:ring-blue-100 dark:focus:ring-blue-900",
            icon && "pl-12",
            type === "password" && "pr-12",
            error
              ? "border-red-300 focus:border-red-500"
              : "border-gray-200 dark:border-gray-600 focus:border-blue-500",
            disabled &&
              "bg-gray-50 dark:bg-gray-700 cursor-not-allowed opacity-50",
            label && "pt-6"
          )}
          {...props}
        />

        {type === "password" && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        )}
      </div>

      {error && (
        <motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-2 text-sm text-red-500 flex items-center"
        >
          <span className="mr-1">⚠️</span>
          {error}
        </motion.p>
      )}
    </motion.div>
  );
};

export default Input;
