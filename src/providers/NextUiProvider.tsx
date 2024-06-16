'use client'

import { ReactNode } from "react"
import { NextUIProvider } from '@nextui-org/react'

interface NextProviderProps {
    children: ReactNode
}

export const NextUiProvider = ({children}: NextProviderProps) =>{
    return (
        <NextUIProvider>
            {children}
        </NextUIProvider>
    )
}