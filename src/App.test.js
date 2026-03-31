import { render, screen } from '@testing-library/react';
import App from './App';

test('renders AVL simulator home title', () => {
  render(<App />);
  const titleElement = screen.getByText(/simulador de árvore avl/i);
  expect(titleElement).toBeInTheDocument();
});
