import React, { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { MapPin, Loader2 } from "lucide-react";

export default function AddressAutocomplete({ 
  value, 
  onChange, 
  placeholder = "Enter your address...",
  className = "" 
}) {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef(null);
  const timeoutRef = useRef(null);

  // Simulated address suggestions (in real app, use Google Places API)
  const mockAddresses = [
    { id: 1, description: "123 Bay Street, Toronto, ON, Canada", main_text: "123 Bay Street", secondary_text: "Toronto, ON" },
    { id: 2, description: "456 Yonge Street, Toronto, ON, Canada", main_text: "456 Yonge Street", secondary_text: "Toronto, ON" },
    { id: 3, description: "789 Queen Street West, Toronto, ON, Canada", main_text: "789 Queen Street West", secondary_text: "Toronto, ON" },
    { id: 4, description: "100 King Street, Mississauga, ON, Canada", main_text: "100 King Street", secondary_text: "Mississauga, ON" },
    { id: 5, description: "555 University Avenue, Toronto, ON, Canada", main_text: "555 University Avenue", secondary_text: "Toronto, ON" }
  ];

  const searchAddresses = async (query) => {
    if (!query || query.length < 3) {
      setSuggestions([]);
      return;
    }

    setLoading(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Filter mock addresses based on query
    const filtered = mockAddresses.filter(addr => 
      addr.description.toLowerCase().includes(query.toLowerCase())
    );
    
    setSuggestions(filtered);
    setLoading(false);
    setShowSuggestions(true);
  };

  const handleInputChange = (e) => {
    const newValue = e.target.value;
    onChange(newValue);
    
    // Debounce the search
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    timeoutRef.current = setTimeout(() => {
      searchAddresses(newValue);
    }, 300);
  };

  const handleSuggestionClick = (suggestion) => {
    onChange(suggestion.description);
    setSuggestions([]);
    setShowSuggestions(false);
    
    // Parse address into components for the parent
    const parts = suggestion.description.split(', ');
    const addressData = {
      street: parts[0] || '',
      city: parts[1] || '',
      province: parts[2] || '',
      postal_code: '', // Would be extracted from API response
      full_address: suggestion.description
    };
    
    // Call onChange with parsed address if it expects an object
    if (typeof onChange === 'function') {
      onChange(suggestion.description, addressData);
    }
  };

  const handleClickOutside = (e) => {
    if (inputRef.current && !inputRef.current.contains(e.target)) {
      setShowSuggestions(false);
    }
  };

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="relative" ref={inputRef}>
      <div className="relative">
        <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
        <Input
          type="text"
          value={value}
          onChange={handleInputChange}
          placeholder={placeholder}
          className={`pl-10 ${className}`}
          onFocus={() => {
            if (suggestions.length > 0) {
              setShowSuggestions(true);
            }
          }}
        />
        {loading && (
          <Loader2 className="absolute right-3 top-3 h-4 w-4 text-gray-400 animate-spin" />
        )}
      </div>
      
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {suggestions.map((suggestion) => (
            <div
              key={suggestion.id}
              className="px-4 py-3 cursor-pointer hover:bg-gray-50 flex items-start gap-3 border-b border-gray-100 last:border-b-0"
              onClick={() => handleSuggestionClick(suggestion)}
            >
              <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="font-medium text-gray-900 truncate">
                  {suggestion.main_text}
                </div>
                <div className="text-sm text-gray-500 truncate">
                  {suggestion.secondary_text}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {showSuggestions && suggestions.length === 0 && !loading && value.length >= 3 && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg">
          <div className="px-4 py-3 text-gray-500 text-center">
            No addresses found. Try a different search term.
          </div>
        </div>
      )}
    </div>
  );
}