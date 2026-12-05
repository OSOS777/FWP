const styles = {
  primary: 'bg-emerald-500 hover:bg-emerald-400 text-slate-950',
  outline: 'border border-slate-600 text-slate-100 hover:bg-slate-800',
  danger: 'bg-red-600 hover:bg-red-500 text-white'
}

function Button({ children, type = 'button', variant = 'primary', className = '', ...props }) {
  return (
    <button
      type={type}
      className={`rounded-lg px-5 py-2.5 font-semibold transition-colors disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export default Button