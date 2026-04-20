import React, { useEffect, useRef, useState } from "react";
import useDebounce from "./hooks/useDebounce";
import { IBook, ApiResponse, SearchStatus } from "./types";

const App = () => {
  const [search, setSearch] = useState("");
  const [state, setState] = useState<ApiResponse<IBook[]>>({
    data: null,
    error: null,
    isLoading: false,
  });
  const [status, setStatus] = useState<SearchStatus>(SearchStatus.IDLE);

  const debounceSearch = useDebounce(search, 500);
  const controllerRef = useRef<AbortController | null>(null);

  const getErrorMessage = (error: any): string => {
    if (!navigator.onLine) return "Check your internet connection.";
    if (error.name === "AbortError") return "Request cancelled";
    if (error.status === 404) return "No books found.";
    if (error.status === 500) return "Server is down, try later.";
    return "Something went wrong.";
  };

  useEffect(() => {
    console.log(debounceSearch,"debounce....")
    if (!debounceSearch || debounceSearch.length < 2) {
      return;
    }

    const fetchBooks = async () => {
      try {
        setStatus(SearchStatus.SEARCHING);
        
        setState({
          data: null,
          error: null,
          isLoading: true,
        });

        if (controllerRef.current) {
          controllerRef.current.abort();
        }

        const controller = new AbortController();
        controllerRef.current = controller;

        const response = await fetch(
          `https://openlibrary.org/search.json?q=${debounceSearch}`,
          { signal: controller.signal },
        );

        if (!response.ok) {
          throw { status: response.status };
        }

        const data = await response.json();

        setState({
          data: data.docs,
          error: null,
          isLoading: false,
        });

        setStatus(SearchStatus.SUCCESS);
      } catch (error: any) {
        if (error?.name === "AbortError") return;

        setState({
          data: null,
          error: getErrorMessage(error),
          isLoading: false,
        });

        setStatus(SearchStatus.ERROR);
      } finally {
        controllerRef.current = null;
      }
    };

    fetchBooks();
  }, [debounceSearch]);

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <h1 className="pb-3 font-bold text-xl">BOOK SEARCH HERE</h1>

      <input
        className="w-full text-lg px-4 py-2 rounded-lg border h-12"
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search books..."
      />

      {search.length > 0 && search.length < 2 && (
        <p className="text-red-500">Type at least 2 characters...</p>
      )}

      {status === SearchStatus.SEARCHING && (
        <p className="text-gray-500">Loading...</p>
      )}

      {status === SearchStatus.ERROR && state.error && (
        <p className="text-red-500">{state.error}</p>
      )}

      {status === SearchStatus.SUCCESS && state.data && (
        <table className="w-full bg-white shadow-md rounded-lg mt-4">
          <thead className="bg-gray-100">
            <tr>
              <th className="text-left px-4 py-2 font-bold">Title</th>
              <th className="text-left px-4 py-2 font-bold">Author Name</th>
            </tr>
          </thead>

          <tbody>
            {state.data.map((item) => (
              <tr key={item.key}>
                <td className="px-4 py-2">{item.title}</td>
                <td className="px-4 py-2">{item.author_name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default App;
