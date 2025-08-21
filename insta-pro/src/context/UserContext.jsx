import React, { createContext, useState, useContext } from "react";

// Create the context
export const UserContext = createContext(null);

// Custom hook to use the UserContext
export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

// Provider component
export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  /**
   * Update the user state with new data
   */
  const updateUser = (userData) => {
    setUser(userData);
  };

  /**
   * Clear the user state
   */
  const clearUser = () => {
    setUser(null);
  };

  /**
   * Logout helper — clears user and any stored auth data
   */
  const logout = () => {
    setUser(null);
    localStorage.removeItem("authToken"); // remove token if you store it
  };

  return (
    <UserContext.Provider
      value={{
        user,
        setUser,
        updateUser,
        clearUser,
        logout,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export default UserProvider;
