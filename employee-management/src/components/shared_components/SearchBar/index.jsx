import React, { useState } from 'react';
import { Search, X } from 'lucide-react';
import './index.css';

export const SearchBar = ({ onSearch, onClear, isLoading }) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(query);
  };

  const handleClear = () => {
    setQuery('');
    onClear();
  };

  return (
    <form className="search-bar-form" onSubmit={handleSubmit}>
      <div className="search-input-wrapper">
        <Search className="search-icon" size={18} />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search employees by ID (e.g. 549) or keyword..."
          className="search-input"
          disabled={isLoading}
        />
        {query && (
          <button
            type="button"
            className="search-clear-btn"
            onClick={handleClear}
            aria-label="Clear search"
            disabled={isLoading}
          >
            <X size={16} />
          </button>
        )}
      </div>
      <button
        type="submit"
        className="btn btn-primary search-submit-btn"
        disabled={isLoading}
      >
        Search
      </button>
    </form>
  );
};

export default SearchBar;
