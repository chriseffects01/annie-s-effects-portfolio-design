"use client";

import { useEffect, useRef, useState } from "react";
import { adminService } from "@/features/admin/services/admin-service";
import type {
  AdminContactMessage,
  ContactStatus,
} from "@/features/admin/services/admin-service";
import { MessageDetailPanel } from "@/features/admin/messages/components/message-detail-panel";
import {
  MessageListPanel,
  type MessageFilter,
} from "@/features/admin/messages/components/message-list-panel";

const PAGE_SIZE = 20;
type Pagination = { page: number; limit: number; total: number };
type Listing = {
  key: string;
  items: AdminContactMessage[];
  pagination: Pagination;
  error: string | null;
};
type Detail = {
  key: string;
  message: AdminContactMessage | null;
  error: string | null;
};
const emptyPagination: Pagination = { page: 1, limit: PAGE_SIZE, total: 0 };

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export function MessagesInbox() {
  const [filter, setFilter] = useState<MessageFilter>("all");
  const [page, setPage] = useState(1);
  const [listRetry, setListRetry] = useState(0);
  const [listing, setListing] = useState<Listing | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectionVersion, setSelectionVersion] = useState(0);
  const [detailRetry, setDetailRetry] = useState(0);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [pendingStatus, setPendingStatus] = useState<ContactStatus | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [updateError, setUpdateError] = useState<string | null>(null);
  const listRequest = useRef(0);
  const detailRequest = useRef(0);
  const statusRequest = useRef(0);

  const listKey = `${filter}:${page}:${listRetry}`;
  const currentListing = listing?.key === listKey ? listing : null;
  const listLoading = currentListing === null;
  const detailKey = selectedId
    ? `${selectedId}:${selectionVersion}:${detailRetry}`
    : "";
  const currentDetail = detail?.key === detailKey ? detail : null;
  const detailLoading = Boolean(selectedId) && currentDetail === null;

  useEffect(() => {
    let active = true;
    const requestId = ++listRequest.current;
    void adminService
      .listMessages(page, PAGE_SIZE, filter === "all" ? undefined : filter)
      .then((result) => {
        if (!active || requestId !== listRequest.current) return;
        setListing({ key: listKey, ...result, error: null });
        const pageCount = Math.max(1, Math.ceil(result.pagination.total / PAGE_SIZE));
        if (page > pageCount) setPage(pageCount);
      })
      .catch((reason: unknown) => {
        if (!active || requestId !== listRequest.current) return;
        setListing({
          key: listKey,
          items: [],
          pagination: emptyPagination,
          error: errorMessage(reason, "Messages could not be loaded."),
        });
      });
    return () => { active = false; };
  }, [filter, listKey, page]);

  useEffect(() => {
    if (!selectedId) return;
    let active = true;
    const requestId = ++detailRequest.current;
    void adminService
      .getMessage(selectedId)
      .then((message) => {
        if (active && requestId === detailRequest.current) {
          setDetail({ key: detailKey, message, error: null });
        }
      })
      .catch((reason: unknown) => {
        if (active && requestId === detailRequest.current) {
          setDetail({
            key: detailKey,
            message: null,
            error: errorMessage(reason, "This message could not be loaded."),
          });
        }
      });
    return () => { active = false; };
  }, [detailKey, selectedId]);

  function chooseMessage(id: string) {
    detailRequest.current += 1;
    statusRequest.current += 1;
    setPendingStatus(null);
    setSelectedId(id);
    setSelectionVersion((version) => version + 1);
    setDetailRetry(0);
    setFeedback(null);
    setUpdateError(null);
  }

  function changeFilter(nextFilter: MessageFilter) {
    if (nextFilter === filter && page === 1) return;
    listRequest.current += 1;
    setFilter(nextFilter);
    setPage(1);
  }

  function changePage(nextPage: number) {
    listRequest.current += 1;
    setPage(nextPage);
  }

  function retryList() {
    listRequest.current += 1;
    setListRetry((retry) => retry + 1);
  }

  function retryDetail() {
    detailRequest.current += 1;
    setDetailRetry((retry) => retry + 1);
  }

  async function updateStatus(status: ContactStatus) {
    if (!selectedId || !currentDetail?.message || pendingStatus) return;
    const requestId = ++statusRequest.current;
    const selectedAtRequest = selectedId;
    const requestedDetailKey = detailKey;
    setPendingStatus(status);
    setFeedback(null);
    setUpdateError(null);
    try {
      const message = await adminService.updateMessageStatus(selectedAtRequest, status);
      if (requestId === statusRequest.current) {
        setDetail((current) =>
          current?.key === requestedDetailKey
            ? { ...current, message, error: null }
            : current,
        );
        setFeedback(`Message marked ${status}.`);
      }
      listRequest.current += 1;
      setListRetry((retry) => retry + 1);
    } catch (reason) {
      if (requestId === statusRequest.current) {
        setUpdateError(errorMessage(reason, "Message status could not be updated."));
      }
    } finally {
      if (requestId === statusRequest.current) setPendingStatus(null);
    }
  }

  const pagination = currentListing?.pagination ?? emptyPagination;
  const pageCount = Math.max(1, Math.ceil(pagination.total / PAGE_SIZE));

  return (
    <section className="messages-page" aria-labelledby="messages-title">
      <header className="messages-page-heading">
        <div>
          <p className="admin-eyebrow">Annie Creates · Studio</p>
          <h1 id="messages-title">Messages</h1>
          <p className="admin-muted">A quiet place to keep up with every enquiry.</p>
        </div>
      </header>
      {updateError && <p className="messages-update-error" role="alert">{updateError}</p>}
      <div className={`messages-workspace${selectedId ? " is-detail-open" : ""}`}>
        <MessageListPanel
          filter={filter}
          items={currentListing?.items ?? []}
          pagination={pagination}
          loading={listLoading}
          error={currentListing?.error ?? null}
          selectedId={selectedId}
          page={page}
          pageCount={pageCount}
          onFilter={changeFilter}
          onSelect={chooseMessage}
          onRetry={retryList}
          onPage={changePage}
        />
        <MessageDetailPanel
          message={currentDetail?.message ?? null}
          loading={detailLoading}
          error={currentDetail?.error ?? null}
          pendingStatus={pendingStatus}
          feedback={feedback}
          onBack={() => {
            detailRequest.current += 1;
            statusRequest.current += 1;
            setPendingStatus(null);
            setSelectedId(null);
            setFeedback(null);
          }}
          onRetry={retryDetail}
          onUpdateStatus={(status) => void updateStatus(status)}
        />
      </div>
    </section>
  );
}
