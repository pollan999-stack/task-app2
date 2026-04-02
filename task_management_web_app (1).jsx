import React, { useMemo, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Search,
  CalendarDays,
  Circle,
  CheckCircle2,
  Clock3,
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  UserRound,
  Flag,
  ChevronRight,
  ArrowLeft,
  Trash2,
  PencilLine,
  Filter,
  X,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";

const initialTasks = [
  {
    id: 1,
    title: "브랜드 캠페인 일정안 정리",
    project: "브랜딩",
    assignee: "재희",
    priority: "높음",
    status: "진행 중",
    dueDate: "2026-04-05",
    description: "2분기 캠페인용 채널별 일정과 산출물을 정리합니다.",
    createdAt: "2026-04-01",
    history: [
      { id: "h1", type: "create", message: "업무가 등록되었습니다.", date: "2026-04-01 09:00" },
    ],
  },
  {
    id: 2,
    title: "광고 소재 1차 검수",
    project: "퍼포먼스(DA 등)",
    assignee: "민수",
    priority: "중간",
    status: "대기",
    dueDate: "2026-04-08",
    description: "메타/유튜브용 정적 소재 및 카피 초안 검수",
    createdAt: "2026-04-01",
    history: [
      { id: "h2", type: "create", message: "업무가 등록되었습니다.", date: "2026-04-01 10:30" },
    ],
  },
  {
    id: 3,
    title: "주간 리포트 작성",
    project: "기타",
    assignee: "수연",
    priority: "낮음",
    status: "완료",
    dueDate: "2026-04-02",
    description: "주간 성과와 다음 액션 아이템 정리",
    createdAt: "2026-03-31",
    history: [
      { id: "h3", type: "create", message: "업무가 등록되었습니다.", date: "2026-03-31 14:10" },
    ],
  },
  {
    id: 4,
    title: "신규 랜딩페이지 와이어 검토",
    project: "제품 개발",
    assignee: "도윤",
    priority: "높음",
    status: "진행 중",
    dueDate: "2026-04-10",
    description: "전환율 개선용 신규 랜딩 구조 검토",
    createdAt: "2026-04-02",
    history: [
      { id: "h4", type: "create", message: "업무가 등록되었습니다.", date: "2026-04-02 11:20" },
    ],
  },
];

const navItems = [
  { key: "dashboard", label: "대시보드", icon: LayoutDashboard },
  { key: "tasks", label: "담당자별 업무 목록", icon: ListTodo },
  { key: "projects", label: "프로젝트별 업무 목록", icon: FolderKanban },
];

const statusOrder = ["대기", "진행 중", "완료"];

const statusIcon = {
  대기: Circle,
  "진행 중": Clock3,
  완료: CheckCircle2,
};

const priorityTone = {
  높음: "destructive",
  중간: "secondary",
  낮음: "outline",
};

const projectOptions = ["제품 개발", "브랜딩", "퍼포먼스(DA 등)", "바이럴", "기타"];

function formatDate(dateString) {
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return "-";
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
}

function formatDateTime(date = new Date()) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function daysLeft(dateString) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateString);
  target.setHours(0, 0, 0, 0);
  return Math.round((target - today) / (1000 * 60 * 60 * 24));
}

function getDdayTone(dday) {
  if (dday === 0 || dday === 1 || dday < 0) return "bg-red-100 text-red-700";
  if (dday >= 2 && dday <= 7) return "bg-orange-100 text-orange-700";
  if (dday >= 8 && dday <= 14) return "bg-yellow-100 text-yellow-700";
  if (dday > 14) return "bg-green-100 text-green-700";
  return "bg-slate-100 text-slate-700";
}

function ddayLabel(dday) {
  if (dday < 0) return `${Math.abs(dday)}일 지남`;
  if (dday === 0) return "오늘 마감";
  return `${dday}일 남음`;
}

function sortByUrgency(a, b) {
  return daysLeft(a.dueDate) - daysLeft(b.dueDate);
}

export const __testables = {
  formatDate,
  formatDateTime,
  daysLeft,
  getDdayTone,
  ddayLabel,
  sortByUrgency,
};

function runDevAssertions() {
  if (typeof window === "undefined") return;
  try {
    console.assert(getDdayTone(0) === "bg-red-100 text-red-700", "오늘 마감은 빨간색이어야 합니다.");
    console.assert(getDdayTone(1) === "bg-red-100 text-red-700", "1일 남음은 빨간색이어야 합니다.");
    console.assert(getDdayTone(3) === "bg-orange-100 text-orange-700", "3일 남음은 주황색이어야 합니다.");
    console.assert(getDdayTone(10) === "bg-yellow-100 text-yellow-700", "10일 남음은 노란색이어야 합니다.");
    console.assert(getDdayTone(20) === "bg-green-100 text-green-700", "20일 남음은 초록색이어야 합니다.");
    console.assert(ddayLabel(0) === "오늘 마감", "0일 라벨이 잘못되었습니다.");
    console.assert(ddayLabel(-2) === "2일 지남", "지연 라벨이 잘못되었습니다.");
  } catch {
    // no-op
  }
}

runDevAssertions();

function MetricCard({ title, value, caption, icon: Icon }) {
  return (
    <Card className="rounded-2xl border-0 shadow-sm">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">{title}</p>
            <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{value}</p>
            <p className="mt-2 text-sm text-slate-500">{caption}</p>
          </div>
          <div className="rounded-2xl bg-slate-100 p-3 text-slate-700">
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function AppSidebar({ active, setActive, onAddTask }) {
  return (
    <aside className="flex h-full w-full flex-col rounded-[28px] border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-6 flex items-center gap-3 px-2 py-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-900 text-white">
          <FolderKanban className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm text-slate-500">업무 관리</p>
          <h1 className="text-lg font-semibold tracking-tight text-slate-900">Projects Hub</h1>
        </div>
      </div>

      <Button
        className="mb-5 flex h-16 flex-col items-center justify-center gap-1 rounded-2xl bg-blue-600 text-base font-semibold text-white hover:bg-blue-700"
        onClick={onAddTask}
      >
        <Plus className="h-4 w-4" />
        새 업무 추가
      </Button>

      <nav className="space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.key;
          return (
            <button
              key={item.key}
              onClick={() => setActive(item.key)}
              className={`flex w-full items-center justify-between rounded-2xl px-3 py-3 text-left transition ${
                isActive ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4" />
                <span className="text-sm font-medium">{item.label}</span>
              </span>
              <ChevronRight className="h-4 w-4 opacity-70" />
            </button>
          );
        })}
      </nav>

      <div className="mt-auto rounded-2xl bg-slate-50 p-4">
        <p className="text-sm font-medium text-slate-900">오늘의 포인트</p>
        <p className="mt-2 text-sm leading-6 text-slate-600">새 업무를 등록하면 목록, 프로젝트, 진행 현황이 자동으로 반영됩니다.</p>
      </div>
    </aside>
  );
}

function TaskCard({ task, onClick }) {
  const StatusIcon = statusIcon[task.status] || Circle;
  const dday = daysLeft(task.dueDate);

  return (
    <motion.button
      layout
      onClick={() => onClick(task)}
      className={`w-full rounded-2xl border ${dday < 0 ? "border-red-300" : "border-slate-200"} bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="rounded-full">{task.project}</Badge>
            <Badge variant={priorityTone[task.priority] || "secondary"} className="rounded-full">{task.priority}</Badge>
          </div>
          <h3 className="line-clamp-1 text-base font-semibold text-slate-900">{task.title}</h3>
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">{task.description}</p>
        </div>
        <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-slate-400" />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-slate-500">
        <span className="inline-flex items-center gap-1.5"><StatusIcon className="h-4 w-4" />{task.status}</span>
        <span className="inline-flex items-center gap-1.5"><UserRound className="h-4 w-4" />{task.assignee}</span>
        <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4" />{formatDate(task.dueDate)}</span>
        <span className={`rounded-full px-2 py-0.5 text-xs ${getDdayTone(dday)}`}>{ddayLabel(dday)}</span>
      </div>
    </motion.button>
  );
}

function Dashboard({ tasks, onOpenTask }) {
  const total = tasks.length;
  const done = tasks.filter((t) => t.status === "완료").length;
  const inProgress = tasks.filter((t) => t.status === "진행 중").length;
  const delayed = tasks.filter((t) => t.status !== "완료" && daysLeft(t.dueDate) < 0).length;
  const completion = total ? Math.round((done / total) * 100) : 0;
  const upcoming = [...tasks].sort(sortByUrgency).slice(0, 4);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-[28px] bg-blue-600 p-6 text-white shadow-sm md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm text-slate-200">프로젝트 개요</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight">한 곳에서 업무를 정리하고 추적하세요</h2>
          <p className="mt-3 text-sm leading-6 text-slate-100">업무 등록, 상태 변경, 마감일 관리, 프로젝트별 진행 현황을 한 화면에서 볼 수 있습니다.</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard title="전체 업무" value={total} caption="현재 등록된 전체 업무 수" icon={ListTodo} />
        <MetricCard title="진행 중" value={inProgress} caption="즉시 확인이 필요한 업무" icon={Clock3} />
        <MetricCard title="완료" value={done} caption={`완료율 ${completion}%`} icon={CheckCircle2} />
        <MetricCard title="지연" value={delayed} caption="마감일이 지난 업무" icon={Flag} />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.3fr_0.7fr]">
        <Card className="rounded-[28px] border-0 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xl">마감 임박 업무</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcoming.map((task) => (
              <TaskCard key={task.id} task={task} onClick={onOpenTask} />
            ))}
          </CardContent>
        </Card>

        <Card className="rounded-[28px] border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-xl">진행률</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-2xl bg-slate-50 p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm text-slate-500">전체 완료 비율</span>
                <span className="text-sm font-semibold text-slate-900">{completion}%</span>
              </div>
              <Progress value={completion} className="h-3" />
            </div>

            <div className="mt-5 space-y-3">
              {statusOrder.map((status) => {
                const count = tasks.filter((t) => t.status === status).length;
                const StatusIcon = statusIcon[status];
                return (
                  <div key={status} className="flex items-center justify-between rounded-2xl border border-slate-200 p-4">
                    <div className="flex items-center gap-3">
                      <div className="rounded-xl bg-slate-100 p-2">
                        <StatusIcon className="h-4 w-4 text-slate-700" />
                      </div>
                      <span className="text-sm font-medium text-slate-800">{status}</span>
                    </div>
                    <span className="text-sm font-semibold text-slate-900">{count}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function TaskList({ tasks, query, setQuery, statusFilter, setStatusFilter, projectFilter, setProjectFilter, onOpenTask }) {
  const projects = Array.from(new Set(tasks.map((t) => t.project)));

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const q = query.trim().toLowerCase();
      const matchesQuery = !q || [task.title, task.description, task.project, task.assignee].join(" ").toLowerCase().includes(q);
      const matchesStatus = statusFilter === "전체" || task.status === statusFilter;
      const matchesProject = projectFilter === "전체" || task.project === projectFilter;
      return matchesQuery && matchesStatus && matchesProject;
    });
  }, [tasks, query, statusFilter, projectFilter]);

  const groupedByAssignee = Array.from(
    filteredTasks.reduce((acc, task) => {
      if (!acc.has(task.assignee)) acc.set(task.assignee, []);
      acc.get(task.assignee).push(task);
      return acc;
    }, new Map())
  ).sort((a, b) => a[0].localeCompare(b[0], "ko"));

  return (
    <div className="space-y-5">
      <Card className="rounded-[28px] border-0 shadow-sm">
        <CardContent className="p-5">
          <div className="grid gap-3 lg:grid-cols-[1fr_180px_180px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="업무명, 담당자, 프로젝트 검색" className="h-11 rounded-2xl pl-10" />
            </div>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-11 rounded-2xl">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue placeholder="상태" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="전체">전체 상태</SelectItem>
                {statusOrder.map((status) => (
                  <SelectItem key={status} value={status}>{status}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={projectFilter} onValueChange={setProjectFilter}>
              <SelectTrigger className="h-11 rounded-2xl">
                <FolderKanban className="mr-2 h-4 w-4" />
                <SelectValue placeholder="프로젝트" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="전체">전체 프로젝트</SelectItem>
                {projects.map((project) => (
                  <SelectItem key={project} value={project}>{project}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 xl:grid-cols-2 2xl:grid-cols-3">
        {groupedByAssignee.map(([assignee, items]) => {
          const done = items.filter((task) => task.status === "완료").length;
          return (
            <Card key={assignee} className="rounded-[28px] border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between gap-3 text-xl">
                  <span className="inline-flex items-center gap-2">
                    <UserRound className="h-5 w-5 text-slate-500" />
                    {assignee}
                  </span>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="rounded-full">전체 {items.length}건</Badge>
                    <Badge variant="secondary" className="rounded-full">완료 {done}건</Badge>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {items.slice().sort(sortByUrgency).map((task) => (
                  <TaskCard key={task.id} task={task} onClick={onOpenTask} />
                ))}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {groupedByAssignee.length === 0 && (
        <Card className="rounded-[28px] border-dashed shadow-none">
          <CardContent className="flex flex-col items-center justify-center p-12 text-center">
            <ListTodo className="h-10 w-10 text-slate-300" />
            <p className="mt-4 text-lg font-medium text-slate-800">조건에 맞는 업무가 없습니다</p>
            <p className="mt-2 text-sm text-slate-500">검색어 또는 필터를 변경해 보세요.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function ProjectsView({ tasks }) {
  const grouped = Array.from(
    tasks.reduce((acc, task) => {
      if (!acc.has(task.project)) acc.set(task.project, []);
      acc.get(task.project).push(task);
      return acc;
    }, new Map())
  );

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {grouped.map(([project, items]) => {
        const done = items.filter((item) => item.status === "완료").length;
        const progress = Math.round((done / items.length) * 100);
        return (
          <Card key={project} className="rounded-[28px] border-0 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-3 text-xl">
                <span>{project}</span>
                <Badge variant="outline" className="rounded-full">{items.length}건</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-4 rounded-2xl bg-slate-50 p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm text-slate-500">프로젝트 진행률</span>
                  <span className="text-sm font-semibold text-slate-900">{progress}%</span>
                </div>
                <Progress value={progress} className="h-3" />
              </div>
              <div className="space-y-3">
                {items.map((task) => (
                  <div key={task.id} className="rounded-2xl border border-slate-200 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-medium text-slate-900">{task.title}</p>
                        <p className="mt-1 text-sm text-slate-500">담당자 {task.assignee} · 마감 {formatDate(task.dueDate)}</p>
                      </div>
                      <Badge variant="secondary" className="rounded-full">{task.status}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

function TaskRegistrationPage({ onBack, onSave }) {
  const [form, setForm] = useState({
    title: "",
    project: "",
    assignee: "",
    priority: "중간",
    status: "대기",
    dueDate: "",
    description: "",
  });

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const canSave = form.title.trim() && form.project.trim() && form.assignee.trim() && form.dueDate;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="outline" className="rounded-2xl" onClick={onBack}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            돌아가기
          </Button>
          <div>
            <p className="text-sm text-slate-500">새 업무 추가</p>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900">업무 등록</h2>
          </div>
        </div>
        <Button className="rounded-2xl" disabled={!canSave} onClick={() => canSave && onSave(form)}>
          등록하기
        </Button>
      </div>

      <Card className="rounded-[28px] border-0 shadow-sm">
        <CardContent className="grid gap-5 p-6 md:grid-cols-2">
          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-medium text-slate-700">업무명</label>
            <Input value={form.title} onChange={(e) => update("title", e.target.value)} className="h-11 rounded-2xl" placeholder="예: 홈페이지 배너 수정안 요청" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">프로젝트</label>
            <Select value={form.project} onValueChange={(value) => update("project", value)}>
              <SelectTrigger className="h-11 rounded-2xl">
                <SelectValue placeholder="프로젝트를 선택하세요" />
              </SelectTrigger>
              <SelectContent>
                {projectOptions.map((project) => (
                  <SelectItem key={project} value={project}>{project}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">담당자</label>
            <Input value={form.assignee} onChange={(e) => update("assignee", e.target.value)} className="h-11 rounded-2xl" placeholder="예: 재희" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">우선순위</label>
            <Select value={form.priority} onValueChange={(value) => update("priority", value)}>
              <SelectTrigger className="h-11 rounded-2xl"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="높음">높음</SelectItem>
                <SelectItem value="중간">중간</SelectItem>
                <SelectItem value="낮음">낮음</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">상태</label>
            <Select value={form.status} onValueChange={(value) => update("status", value)}>
              <SelectTrigger className="h-11 rounded-2xl"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="대기">대기</SelectItem>
                <SelectItem value="진행 중">진행 중</SelectItem>
                <SelectItem value="완료">완료</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-medium text-slate-700">마감일</label>
            <Input type="date" value={form.dueDate} onChange={(e) => update("dueDate", e.target.value)} className="h-11 rounded-2xl" />
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-medium text-slate-700">상세 설명</label>
            <Textarea value={form.description} onChange={(e) => update("description", e.target.value)} className="min-h-[140px] rounded-2xl" placeholder="업무 목적, 요청 사항, 전달 메모를 적어주세요." />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function TaskDetailDialog({ task, onClose, onDelete, onCycleStatus, onChangeDueDate }) {
  const [nextDueDate, setNextDueDate] = useState("");

  useEffect(() => {
    setNextDueDate(task?.dueDate || "");
  }, [task]);

  if (!task) return null;
  const StatusIcon = statusIcon[task.status] || Circle;
  const dday = daysLeft(task.dueDate);

  return (
    <Dialog open={!!task} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl rounded-[28px] border-0 p-0">
        <div className="p-6">
          <DialogHeader>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge variant="outline" className="rounded-full">{task.project}</Badge>
              <Badge variant={priorityTone[task.priority] || "secondary"} className="rounded-full">{task.priority}</Badge>
              <Badge variant="secondary" className="rounded-full">{task.status}</Badge>
            </div>
            <DialogTitle className="text-2xl leading-tight">{task.title}</DialogTitle>
            <DialogDescription className="pt-2 leading-6 text-slate-500">생성일 {formatDate(task.createdAt)} · 마감일 {formatDate(task.dueDate)}</DialogDescription>
          </DialogHeader>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">담당자</p>
              <p className="mt-2 font-medium text-slate-900">{task.assignee}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">현재 상태</p>
              <p className="mt-2 inline-flex items-center gap-2 font-medium text-slate-900"><StatusIcon className="h-4 w-4" />{task.status}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">마감까지</p>
              <p className="mt-2 font-medium text-slate-900">{ddayLabel(dday)}</p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_320px]">
            <div className="rounded-2xl border border-slate-200 p-5">
              <p className="text-sm font-medium text-slate-700">업무 설명</p>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">{task.description || "설명이 없습니다."}</p>
            </div>

            <div className="rounded-2xl border border-slate-200 p-5">
              <p className="text-sm font-medium text-slate-700">마감일 변경</p>
              <div className="mt-3 space-y-3">
                <Input type="date" value={nextDueDate} onChange={(e) => setNextDueDate(e.target.value)} className="h-11 rounded-2xl" />
                <Button className="w-full rounded-2xl" disabled={!nextDueDate || nextDueDate === task.dueDate} onClick={() => onChangeDueDate(task.id, nextDueDate)}>
                  마감일 저장
                </Button>
              </div>
              <p className="mt-3 text-xs leading-5 text-slate-500">마감일을 변경하면 아래 히스토리에 자동으로 기록됩니다.</p>
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-slate-200 p-5">
            <p className="text-sm font-medium text-slate-700">변경 히스토리</p>
            <div className="mt-4 space-y-3">
              {(task.history || []).slice().reverse().map((item) => (
                <div key={item.id} className="rounded-2xl bg-slate-50 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-medium text-slate-800">{item.message}</p>
                    <span className="shrink-0 text-xs text-slate-500">{item.date}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              <Button variant="outline" className="rounded-2xl" onClick={() => onCycleStatus(task.id)}>
                <PencilLine className="mr-2 h-4 w-4" />
                상태 변경
              </Button>
              <Button variant="outline" className="rounded-2xl text-red-600" onClick={() => onDelete(task.id)}>
                <Trash2 className="mr-2 h-4 w-4" />
                삭제
              </Button>
            </div>
            <Button className="rounded-2xl" onClick={onClose}>닫기</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function TaskManagementApp() {
  const [screen, setScreen] = useState("dashboard");
  const [tasks, setTasks] = useState(initialTasks);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("전체");
  const [projectFilter, setProjectFilter] = useState("전체");
  const [selectedTask, setSelectedTask] = useState(null);
  const [toast, setToast] = useState("");

  const showToast = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2000);
  };

  const handleAddTaskPage = () => setScreen("register");

  const handleSaveTask = (form) => {
    const now = new Date();
    const newTask = {
      id: Date.now(),
      ...form,
      createdAt: now.toISOString().slice(0, 10),
      history: [
        {
          id: `h-${Date.now()}`,
          type: "create",
          message: "업무가 등록되었습니다.",
          date: formatDateTime(now),
        },
      ],
    };
    setTasks((prev) => [newTask, ...prev]);
    setScreen("tasks");
    showToast("업무가 등록되었습니다.");
  };

  const handleDeleteTask = (id) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
    setSelectedTask(null);
    showToast("업무가 삭제되었습니다.");
  };

  const handleCycleStatus = (id) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task;
        const currentIndex = statusOrder.indexOf(task.status);
        const nextStatus = statusOrder[(currentIndex + 1) % statusOrder.length];
        const updated = {
          ...task,
          status: nextStatus,
          history: [
            ...(task.history || []),
            {
              id: `h-${Date.now()}-${Math.random()}`,
              type: "status",
              message: `상태가 '${task.status}'에서 '${nextStatus}'로 변경되었습니다.`,
              date: formatDateTime(new Date()),
            },
          ],
        };
        if (selectedTask?.id === id) setSelectedTask(updated);
        return updated;
      })
    );
  };

  const handleChangeDueDate = (id, nextDueDate) => {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== id || task.dueDate === nextDueDate) return task;
        const updated = {
          ...task,
          dueDate: nextDueDate,
          history: [
            ...(task.history || []),
            {
              id: `h-${Date.now()}-${Math.random()}`,
              type: "dueDate",
              message: `마감일이 ${formatDate(task.dueDate)}에서 ${formatDate(nextDueDate)}로 변경되었습니다.`,
              date: formatDateTime(new Date()),
            },
          ],
        };
        if (selectedTask?.id === id) setSelectedTask(updated);
        return updated;
      })
    );
    showToast("마감일이 변경되었습니다.");
  };

  return (
    <div className="min-h-screen bg-slate-100 p-4 text-slate-900 md:p-6">
      <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-7xl gap-6 lg:grid-cols-[280px_1fr]">
        <div className="lg:sticky lg:top-6 lg:h-[calc(100vh-3rem)]">
          <AppSidebar active={screen === "register" ? "tasks" : screen} setActive={setScreen} onAddTask={handleAddTaskPage} />
        </div>

        <main className="space-y-6">
          <div className="flex items-center justify-between gap-3 rounded-[28px] bg-white px-5 py-4 shadow-sm">
            <div>
              <p className="text-sm text-slate-500">팀 운영 화면</p>
              <h2 className="text-xl font-semibold tracking-tight text-slate-900">
                {screen === "dashboard" ? "대시보드" : screen === "tasks" ? "담당자별 업무 목록" : screen === "projects" ? "프로젝트별 업무 목록" : "업무 등록"}
              </h2>
            </div>
            <div className="flex items-center gap-2 rounded-2xl bg-slate-50 px-3 py-2 text-sm text-slate-600">
              <CalendarDays className="h-4 w-4" />
              오늘 기준 현황
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div key={screen} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.18 }}>
              {screen === "dashboard" && <Dashboard tasks={tasks} onOpenTask={setSelectedTask} />}
              {screen === "tasks" && (
                <TaskList
                  tasks={tasks}
                  query={query}
                  setQuery={setQuery}
                  statusFilter={statusFilter}
                  setStatusFilter={setStatusFilter}
                  projectFilter={projectFilter}
                  setProjectFilter={setProjectFilter}
                  onOpenTask={setSelectedTask}
                />
              )}
              {screen === "projects" && <ProjectsView tasks={tasks} />}
              {screen === "register" && <TaskRegistrationPage onBack={() => setScreen("tasks")} onSave={handleSaveTask} />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <TaskDetailDialog
        task={selectedTask}
        onClose={() => setSelectedTask(null)}
        onDelete={handleDeleteTask}
        onCycleStatus={handleCycleStatus}
        onChangeDueDate={handleChangeDueDate}
      />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-2xl bg-slate-900 px-4 py-3 text-sm text-white shadow-lg"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              {toast}
              <button className="ml-2 opacity-70 hover:opacity-100" onClick={() => setToast("") }>
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
