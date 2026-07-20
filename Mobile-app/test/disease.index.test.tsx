import { fireEvent, render, waitFor } from "@testing-library/react-native";
import axios from "axios";
import React from "react";
import DiseaseData from "../app/(disease)/index";

jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe("DiseaseData Screen", () => {
  beforeEach(() => {
    mockedAxios.get.mockReset();
  });

  it("renders header and loads list", async () => {
    mockedAxios.get.mockResolvedValue({
      data: {
        items: [
          {
            _id: "1",
            disease_id: "D001",
            disease_name: "Blight",
            plant_name: "Tomato",
            description: "Leaf spots and lesions",
            diseased_img: "https://example.com/d1.jpg",
            healthy_img: "https://example.com/h1.jpg",
          },
        ],
        total: 1,
      },
    });

    const { findByText } = render(<DiseaseData />);

    // Header appears after loading completes
    await expect(findByText("Plant Disease Database")).resolves.toBeTruthy();
    await expect(findByText("Blight")).resolves.toBeTruthy();
  });

  it("shows loading then error state", async () => {
    mockedAxios.get.mockRejectedValueOnce(new Error("Network Error"));

    const { getByText, findByText } = render(<DiseaseData />);

    expect(getByText("Loading diseases...")).toBeTruthy();
    await expect(findByText(/Failed to load data/i)).resolves.toBeTruthy();
  });

  it("filters by search text", async () => {
    mockedAxios.get.mockResolvedValue({
      data: {
        items: [
          {
            _id: "1",
            disease_id: "D001",
            disease_name: "Blight",
            plant_name: "Tomato",
            description: "x",
            diseased_img: "u",
            healthy_img: "u",
          },
          {
            _id: "2",
            disease_id: "D002",
            disease_name: "Rust",
            plant_name: "Wheat",
            description: "y",
            diseased_img: "u",
            healthy_img: "u",
          },
        ],
        total: 2,
      },
    });

    const { getByPlaceholderText, findByText, queryByText } = render(
      <DiseaseData />
    );

    await findByText("Blight");
    const input = getByPlaceholderText("Search diseases or plants...");
    fireEvent.changeText(input, "Rust");

    await waitFor(() => {
      expect(queryByText("Blight")).toBeNull();
      expect(queryByText("Rust")).toBeTruthy();
    });
  });
});
