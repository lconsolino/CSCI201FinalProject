import '@mantine/core/styles.css';
import { MantineProvider } from '@mantine/core';
import { Outlet } from '@tanstack/react-router';

function App() {
  return (
    <MantineProvider>
      <Outlet></Outlet>
    </MantineProvider>
  )
}

export default App