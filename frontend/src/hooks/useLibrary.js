import { useContext } from 'react';
import { LibraryContext } from '../context/LibraryContext.jsx';

export const useLibrary = () => {
  const ctx = useContext(LibraryContext);
  if (!ctx) {
    throw new Error('useLibrary must be used within a LibraryProvider');
  }
  return ctx;
};
