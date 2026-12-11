import React, { createContext, useState } from 'react';
import { AuthContextType } from '../../types/AuthContextType';
import { User } from '../../types/UserType';

export const AuthContext = createContext<AuthContextType>({
    user: null,
    setUser: () => { },
    isAppLoading: true,
    setIsAppLoading: () => { }
});

export const AuthWrapper = (props: { children: React.ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);

    // true until App has checked the saved token, so private pages do not redirect too early
    const [isAppLoading, setIsAppLoading] = useState(true);

    return (
        <AuthContext.Provider value={{ user, setUser, isAppLoading, setIsAppLoading }}>
            {props.children}
        </AuthContext.Provider>
    );
}
