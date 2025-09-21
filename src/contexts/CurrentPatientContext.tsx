import React, { createContext, useContext, useState, ReactNode } from 'react';

interface Patient {
  id: string;
  nombre: string;
  edad?: number;
  telefono?: string;
  genero?: string;
  estado?: string;
  ultimaCita?: string;
}

interface CurrentPatientContextType {
  currentPatient: Patient | null;
  setCurrentPatient: (patient: Patient | null) => void;
}

const CurrentPatientContext = createContext<CurrentPatientContextType | undefined>(undefined);

export function CurrentPatientProvider({ children }: { children: ReactNode }) {
  const [currentPatient, setCurrentPatient] = useState<Patient | null>(null);

  return (
    <CurrentPatientContext.Provider value={{ currentPatient, setCurrentPatient }}>
      {children}
    </CurrentPatientContext.Provider>
  );
}

export function useCurrentPatient() {
  const context = useContext(CurrentPatientContext);
  if (context === undefined) {
    throw new Error('useCurrentPatient must be used within a CurrentPatientProvider');
  }
  return context;
}