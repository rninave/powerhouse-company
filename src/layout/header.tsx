import React from 'react';

const Header: React.FC = () => {
    const menu = ['Projects', 'Team', 'About', 'Contact'];

    return (
        <header className="absolute inset-x-0 top-6 flex justify-center z-40" role="banner">
            <div
                className="flex items-center gap-5 bg-white bg-opacity-90 backdrop-blur-sm rounded-[7px] shadow-lg border border-slate-100 -translate-y-1"
                aria-label="Main header"
            >
                <nav role="navigation" aria-label="Primary" className="">
                    <ul className="flex m-0 p-0">
                        {menu.map((item) => (
                            <li key={item} className="list-none">
                                <a
                                    href="#"
                                    onClick={(e) => e.preventDefault()}
                                    className="relative px-5 py-2 group border-r border-gray-200 text-lg font-normal inline-block  text-slate-900  hover:text-slate-800 focus:outline-none"
                                >
                                    {item}
                                    <span
                                        aria-hidden="true"
                                        className="absolute left-5 bottom-2  h-px w-full bg-black transform scale-x-0 origin-left transition-transform duration-200 ease-out group-hover:scale-x-60 group-focus:scale-x-60"
                                    />
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
        </header>
    );
};

export default Header;
