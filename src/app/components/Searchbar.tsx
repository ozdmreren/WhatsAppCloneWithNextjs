"use client";

import { useState } from "react";

interface SearchbarProps {
    onSearch: (query: string) => void;
}

const Searchbar = ({ onSearch }: SearchbarProps) => {
    const [value, setValue] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setValue(e.target.value);
        onSearch(e.target.value);
    };

    const handleClear = () => {
        setValue('');
        onSearch('');
    };

    return (
        <div className='px-3 py-2 bg-white'>
            <div className='relative flex items-center rounded-lg bg-[#f0f2f5] px-3 py-2 gap-2'>
                {value ? (
                    <button onClick={handleClear} className="text-[#8696a0] hover:text-[#54656f] transition-colors">
                        <svg viewBox="0 0 24 24" height="16" width="16" fill="currentColor">
                            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
                        </svg>
                    </button>
                ) : (
                    <svg viewBox="0 0 20 20" height="16" width="16" preserveAspectRatio="xMidYMid meet" fill="none">
                        <title>search</title>
                        <path fillRule="evenodd" clipRule="evenodd" d="M4.36653 4.3664C5.36341 3.36953 6.57714 2.87 8.00012 2.87C9.42309 2.87 10.6368 3.36953 11.6337 4.3664C12.6306 5.36329 13.1301 6.57724 13.1301 8.00062C13.1301 8.57523 13.0412 9.11883 12.8624 9.63057C12.6972 10.1038 12.4733 10.5419 12.1909 10.9444L16.5712 15.3247C16.7454 15.4989 16.8385 15.7046 16.8385 15.9375C16.8385 16.1704 16.7454 16.3761 16.5712 16.5503C16.396 16.7254 16.1866 16.8175 15.948 16.8175C15.7095 16.8175 15.5001 16.7254 15.3249 16.5503L10.9448 12.1906C10.5421 12.4731 10.104 12.697 9.63069 12.8623C9.11895 13.041 8.57535 13.13 8.00074 13.13C6.57736 13.13 5.36341 12.6305 4.36653 11.6336C3.36965 10.6367 2.87012 9.42297 2.87012 8C2.87012 6.57702 3.36965 5.36328 4.36653 4.3664ZM8.00012 4.63C7.06198 4.63 6.26877 4.95685 5.61287 5.61275C4.95698 6.26865 4.63012 7.06186 4.63012 8C4.63012 8.93813 4.95698 9.73134 5.61287 10.3872C6.26877 11.0431 7.06198 11.37 8.00012 11.37C8.93826 11.37 9.73146 11.0431 10.3874 10.3872C11.0433 9.73134 11.3701 8.93813 11.3701 8C11.3701 7.06186 11.0433 6.26865 10.3874 5.61275C9.73146 4.95685 8.93826 4.63 8.00012 4.63Z" fill="#8696a0" />
                    </svg>
                )}
                <input
                    value={value}
                    onChange={handleChange}
                    className='flex-1 bg-transparent outline-none text-sm text-[#111b21] placeholder:text-[#8696a0]'
                    placeholder='Ara veya yeni sohbet başlat'
                />
            </div>
        </div>
    )
}

export default Searchbar
