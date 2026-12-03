import { useDeferredValue, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  AppstoreOutlined, ArrowRightOutlined, BookOutlined, CheckCircleOutlined,
  FileTextOutlined, LeftOutlined, ProfileOutlined, ReloadOutlined,
  RightOutlined, SearchOutlined,
} from '@ant-design/icons';
import { questionnaireApi } from './api/questionnaire.api';
import { normalizeSearch, questionnaireCode, questionnaireTitle, statusLabels } from './catalog';
import { PreviewDialog } from './PreviewDialog';
import type { Questionnaire, QuestionnaireSummary } from './types/questionnaire';
import './App.css';

const navigation = [
  { value: 'all', label: 'Tất cả bộ câu hỏi', icon: AppstoreOutlined },
  { value: 'Normal', label: 'Bộ khảo sát', icon: FileTextOutlined },
  { value: 'Template', label: 'Biểu mẫu', icon: ProfileOutlined },
] as const;
const pageSize = 6;
type Category = (typeof navigation)[number]['value'];
type StatusFilter = NonNullable<Questionnaire['status']> | 'all';
type Sort = 'updated' | 'name' | 'number';
const collator = new Intl.Collator('vi', { numeric: true });
const numberFormat = new Intl.NumberFormat('vi');

function StatusBadge({ status }: { status: Questionnaire['status'] }) {
  return status && <span className="status" data-status={status}>{statusLabels[status]}</span>;
}

function QuestionnaireCard({ item, onOpen }: {
  item: QuestionnaireSummary;
  onOpen: () => void;
}) {
  const isTemplate = item.type === 'Template';
  const Icon = isTemplate ? ProfileOutlined : FileTextOutlined;
  const code = questionnaireCode(item.number);
  const title = questionnaireTitle(item);

  return (
    <article className="questionnaire-card">
      <div className="card-top">
        <span className={`tile-icon ${isTemplate ? 'mint' : 'lilac'}`}><Icon /></span>
        <StatusBadge status={item.status} />
      </div>
      <h3><button className="card-title" type="button" onClick={onOpen}>{title}</button></h3>
      <p className="card-description">{item.description || 'Chưa có mô tả.'}</p>
      <div className="card-bottom">
        <span className="card-meta">
          {isTemplate ? 'Biểu mẫu' : item.type === 'Normal' ? 'Bộ khảo sát' : 'Chưa phân loại'}
          {code && <><span aria-hidden="true">·</span><span>{code}</span></>}
          {item.version !== null && <><span aria-hidden="true">·</span><span>v{item.version}</span></>}
        </span>
        <ArrowRightOutlined className="card-arrow" aria-hidden="true" />
      </div>
    </article>
  );
}

export default function App() {
  const [category, setCategory] = useState<Category>('all');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [sort, setSort] = useState<Sort>('updated');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<QuestionnaireSummary | null>(null);
  const catalog = useQuery({
    queryKey: ['questionnaire-catalog'],
    queryFn: ({ signal }) => questionnaireApi.listCatalog(signal),
  });

  const items = catalog.data ?? [];
  const currentCategory = navigation.find((entry) => entry.value === category)!;
  const query = normalizeSearch(useDeferredValue(search).trim());
  const searchTerms = query.split(/\s+/).filter(Boolean);
  const activeCount = items.filter((item) => item.status === 'Active').length;
  const templateCount = items.filter((item) => item.type === 'Template').length;
  const filtered = items.filter((item) => {
    if (category !== 'all' && item.type !== category) return false;
    if (status !== 'all' && item.status !== status) return false;
    const searchable = normalizeSearch([item.name, item.description, questionnaireCode(item.number)].join(' '));
    return searchTerms.every((term) => searchable.includes(term));
  }).toSorted((a, b) => {
    if (sort === 'name') return collator.compare(questionnaireTitle(a), questionnaireTitle(b));
    if (sort === 'number') return (a.number ?? Infinity) - (b.number ?? Infinity) || a.ID.localeCompare(b.ID);
    return (b.modifiedAt ?? '').localeCompare(a.modifiedAt ?? '') || (a.number ?? 0) - (b.number ?? 0);
  });
  const lastPage = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, lastPage);
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const hasFilters = Boolean(search.trim()) || status !== 'all';

  function clearFilters() {
    setSearch('');
    setStatus('all');
    setPage(1);
  }

  return (
    <div className="workspace">
      <a className="skip-link" href="#catalog">Chuyển đến danh sách</a>
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark"><BookOutlined /></span>
          <div><strong>Question Bank</strong><span>Không gian quản lý</span></div>
        </div>
        <nav aria-label="Danh mục thư viện" className="navigation">
          <p className="nav-label">THƯ VIỆN</p>
          {navigation.map(({ value, label, icon: Icon }) => (
            <button
              className="nav-button"
              type="button"
              aria-current={value === category ? 'true' : undefined}
              key={value}
              onClick={() => { setCategory(value); setPage(1); }}
            >
              <Icon /><span>{label}</span>
            </button>
          ))}
        </nav>
      </aside>

      <div className="workspace-body">
        <header className="topbar">
          <div className="topbar-inner">
            <p className="breadcrumb"><span>Thư viện</span><RightOutlined /><strong>{currentCategory.label}</strong></p>
            <button className="secondary-button refresh-button" type="button" disabled={catalog.isFetching} onClick={() => void catalog.refetch()}>
              <ReloadOutlined spin={catalog.isFetching} /> <span>Làm mới</span>
            </button>
          </div>
        </header>

        <main className="main-content">
          <section className="hero" aria-labelledby="page-title">
            <div className="hero-copy">
              <h1 id="page-title">Ngân hàng câu hỏi</h1>
              <p>Duyệt bộ khảo sát, tìm biểu mẫu và xem trước câu hỏi trong thư viện.</p>
            </div>
          </section>

          <section className="overview" aria-label="Tổng quan thư viện">
            {[
              { label: 'Tổng số bộ câu hỏi', count: items.length, icon: AppstoreOutlined, tone: 'lilac' },
              { label: 'Đang dùng', count: activeCount, icon: CheckCircleOutlined, tone: 'mint' },
              { label: 'Biểu mẫu', count: templateCount, icon: ProfileOutlined, tone: 'peach' },
            ].map(({ label, count, icon: Icon, tone }) => (
              <div className="stat" key={label}>
                <span className={`tile-icon ${tone}`}><Icon /></span>
                <div><span className="stat-label">{label}</span><strong>{catalog.data ? numberFormat.format(count) : '—'}</strong></div>
              </div>
            ))}
          </section>

          <section className="catalog" id="catalog" aria-labelledby="catalog-title" tabIndex={-1}>
            <div className="catalog-heading">
              <h2 id="catalog-title">{category === 'all' ? 'Bộ câu hỏi' : currentCategory.label}</h2>
              {catalog.data && <p aria-live="polite">{numberFormat.format(filtered.length)} kết quả</p>}
            </div>
            <div className="toolbar">
              <label className="search-field">
                <SearchOutlined aria-hidden="true" />
                <span className="sr-only">Tìm theo tên, mô tả hoặc mã</span>
                <input type="search" value={search} placeholder="Tìm theo tên, mô tả hoặc mã…" onChange={(event) => { setSearch(event.target.value); setPage(1); }} />
              </label>
              <div className="toolbar-filters">
                <label className="select-field">
                  <span className="sr-only">Lọc theo trạng thái</span>
                  <select value={status} onChange={(event) => { setStatus(event.target.value as StatusFilter); setPage(1); }}>
                    <option value="all">Mọi trạng thái</option>
                    {Object.entries(statusLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
                  </select>
                </label>
                <label className="select-field">
                  <span className="sr-only">Sắp xếp bộ câu hỏi</span>
                  <select value={sort} onChange={(event) => { setSort(event.target.value as Sort); setPage(1); }}>
                    <option value="updated">Mới cập nhật</option>
                    <option value="name">Tên A–Z</option>
                    <option value="number">Mã tăng dần</option>
                  </select>
                </label>
              </div>
            </div>

            {catalog.isError && (
              <div className="state-box" role="alert">
                <strong>Không thể tải thư viện.</strong>
                <button type="button" className="secondary-button" onClick={() => void catalog.refetch()}>Thử lại</button>
              </div>
            )}
            {catalog.isPending && <div className="state-box" role="status">Đang tải bộ câu hỏi…</div>}
            {catalog.data && visible.length === 0 && (
              <div className="state-box">
                <SearchOutlined className="empty-icon" />
                <strong>{hasFilters ? 'Không tìm thấy bộ câu hỏi' : 'Danh mục này chưa có bộ câu hỏi'}</strong>
                {hasFilters && <button type="button" className="secondary-button" onClick={clearFilters}>Xóa bộ lọc</button>}
              </div>
            )}
            <div className="card-grid">
              {visible.map((item) => <QuestionnaireCard key={item.ID} item={item} onOpen={() => setSelected(item)} />)}
            </div>
            {lastPage > 1 && (
              <nav className="pagination" aria-label="Phân trang bộ câu hỏi">
                <button className="secondary-button icon-button" type="button" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)} aria-label="Trang trước"><LeftOutlined /></button>
                <span aria-live="polite">Trang {currentPage} / {lastPage}</span>
                <button className="secondary-button icon-button" type="button" disabled={currentPage === lastPage} onClick={() => setPage(currentPage + 1)} aria-label="Trang sau"><RightOutlined /></button>
              </nav>
            )}
          </section>
        </main>
      </div>
      {selected && <PreviewDialog key={selected.ID} item={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
