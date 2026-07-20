import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import axios from 'axios';
import DiseaseData from '../app/(disease)/index';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('DiseaseData detail flow', () => {
  beforeEach(() => {
    mockedAxios.get.mockReset();
  });

  it('loads detail when a card is tapped', async () => {
    // First call: list
    mockedAxios.get.mockResolvedValue({
      data: {
        items: [
          { _id: '1', disease_id: 'D001', disease_name: 'Blight', plant_name: 'Tomato', description: 'Leaf spots', diseased_img: 'u', healthy_img: 'u' },
        ],
        total: 1,
      },
    } as any);

    const { findByText, getByText } = render(<DiseaseData />);

    // List renders
    await expect(findByText('Blight')).resolves.toBeTruthy();

    // Second call: details
    mockedAxios.get.mockResolvedValue({
      data: {
        disease_id: 'D001',
        disease_name: 'Blight',
        plant_name: 'Tomato',
        description: 'Detailed description',
        diseased_img: 'u',
        healthy_img: 'u',
        symptoms: '- Symptom 1',
        causes: '- Cause 1',
        spread_mechanisms: '- Mechanism 1',
        care_advices: '- Advice 1',
      },
    } as any);

    fireEvent.press(getByText('Learn more'));

    await waitFor(async () => {
      expect(await findByText('Disease Details')).toBeTruthy();
      expect(await findByText('Detailed description')).toBeTruthy();
      expect(await findByText('Symptoms')).toBeTruthy();
      expect(await findByText('Causes')).toBeTruthy();
      expect(await findByText('Spread Mechanisms')).toBeTruthy();
      expect(await findByText('Care Advice')).toBeTruthy();
    });
  });
});
