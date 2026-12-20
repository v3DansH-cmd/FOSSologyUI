/*
 Copyright (C) 2021 Aman Dwivedi (aman.dwivedi5@gmail.com), Shruti Agarwal (mail2shruti.ag@gmail.com),
 Copyright (C) 2022 Soham Banerjee (sohambanerjee4abc@hotmail.com)
 SPDX-FileCopyrightText: 2025 Tiyasa Kundu (tiyasakundu20@gmail.com)

SPDX-License-Identifier: GPL-2.0-only

 This program is free software; you can redistribute it and/or
 modify it under the terms of the GNU General Public License
 version 2 as published by the Free Software Foundation.
 This program is distributed in the hope that it will be useful,
 but WITHOUT ANY WARRANTY; without even the implied warranty of
 MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 GNU General Public License for more details.

 You should have received a copy of the GNU General Public License along
 with this program; if not, write to the Free Software Foundation, Inc.,
 51 Franklin Street, Fifth Floor, Boston, MA  02110-1301, USA.
*/

"use client";

import React, { useEffect, useState } from "react";

// Required functions for API and Error handling
import { handleError } from "@/shared/helper";
import { initialMessage, entriesOptions } from "@/constants/constants";
import messages from "@/constants/messages";
import { InputContainer, Alert } from "@/components/Widgets";
import { getAllJob } from "@/services/jobs";
import Pagination from "@mui/material/Pagination";

const MyRecentJobsPage = () => {
  const initialState = {
    page: 1,
    limit: 10,
  };

  const [jobsDataList, setJobsDataList] = useState([]);
  const [jobsData, setJobsData] = useState(initialState);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState(initialMessage);
  const [showMessage, setShowMessage] = useState(false);
  const [pagesOptions, setPagesOptions] = useState([]);
  const [pages, setPages] = useState(1);

  const formatDate = (date) => {
    const options = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    return new Date(date).toLocaleDateString("en-US", options);
  };

  useEffect(() => {
    setMessage({ type: "success", text: messages.loading });
    setShowMessage(true);

    getAllJob(jobsData)
      .then((res) => {
        const formattedJobs =
          res?.res?.map((job) => ({
            ...job,
            queueDate: formatDate(job.queueDate),
          })) || [];

        setJobsDataList(formattedJobs);
        setPages(res.pages || 1);

        const options = Array.from({ length: res.pages || 1 }, (_, i) => ({
          id: i + 1,
          value: i + 1,
        }));
        setPagesOptions(options);

        setShowMessage(false);
      })
      .catch((error) => {
        handleError(error, setMessage);
        setShowMessage(true);
      });
  }, [jobsData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setJobsData({
      ...jobsData,
      [name]: value,
      page: 1,
    });
  };

  const handlePageChange = (_, value) => {
    if (value >= 1 && value <= pages) {
      setJobsData({ ...jobsData, page: value });
    }
  };

  const filteredJobs =
    jobsDataList?.filter((job) =>
      query === ""
        ? true
        : job?.name?.toLowerCase().includes(query.toLowerCase())
    ) || [];

  return (
    <div className="max-w-6xl mx-auto px-6 sm:px-10 lg:px-12 py-8">
      {showMessage && (
        <div className="mb-6">
          <Alert
            type={message.type}
            setShow={setShowMessage}
            message={message.text}
          />
        </div>
      )}

      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-gray-900">My Recent Jobs</h2>
      </div>

      {/* Controls bar: Show entries on left, Filter input on right */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
        <div className="flex items-center gap-2 text-sm text-gray-700">
          <span className="font-medium whitespace-nowrap">Show entries:</span>
          <InputContainer
            name="limit"
            type="select"
            onChange={handleChange}
            options={entriesOptions}
            property="entry"
          />
        </div>

        <input
          type="search"
          className="w-full sm:w-64 px-3.5 py-2 text-sm border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="Filter Jobs"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {/* Table card */}
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3.5 text-sm font-semibold text-gray-700 border-r border-gray-200">
                Job Name
              </th>
              <th className="px-6 py-3.5 text-sm font-semibold text-gray-700 border-r border-gray-200 text-center">
                Queue Date
              </th>
              <th className="px-6 py-3.5 text-sm font-semibold text-gray-700 text-center">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredJobs.length > 0 ? (
              filteredJobs.map((job, index) => (
                <tr
                  key={job?.id ?? index}
                  className="odd:bg-white even:bg-gray-50 hover:bg-gray-100/70 transition-colors"
                >
                  <td className="px-6 py-4 text-sm font-medium text-gray-900 border-r border-gray-200">
                    {job?.name}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 border-r border-gray-200 text-center">
                    {job?.queueDate}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-800 text-center">
                    {job?.status}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={3}
                  className="px-6 py-8 text-center text-sm text-gray-500"
                >
                  No jobs found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mt-5">
        <div className="flex items-center gap-2 text-sm text-gray-700">
          <span>Go to Page:</span>
          <input
            type="number"
            min={1}
            max={pages}
            className="w-20 px-2.5 py-1.5 text-sm border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            onChange={(e) => handlePageChange(e, Number(e.target.value))}
          />
        </div>

        <Pagination
          name="page"
          className="pagination-div"
          count={pages}
          page={jobsData.page}
          onChange={handlePageChange}
        />
      </div>
    </div>
  );
};

export default MyRecentJobsPage;