import React from "react";

const ButtonOne = ({ children, className, onClick, type = "submit", disabled = false }) => {
    return (
        <button
            type={type}
            disabled={disabled}
            className={`${className} inline-flex items-center justify-center gap-2 rounded-md bg-meta-3 py-2 px-10 text-center font-medium text-white hover:bg-opacity-90 disabled:cursor-not-allowed disabled:opacity-70 lg:px-8 xl:px-10`}
            onClick={onClick}
        >
            {children}
        </button>
    );
};

export default ButtonOne;
