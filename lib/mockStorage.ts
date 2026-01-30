import type { Couple, EarnEvent, SpendRequest, Task, User } from '@/types';

// Seed Data
const MOCK_USERS: User[] = [
    {
        id: 'user-1',
        email: 'pete@example.com',
        name: 'Pete',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: 'user-2',
        email: 'marcia@example.com',
        name: 'Marcia',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
];

const MOCK_COUPLE: Couple = {
    id: 'couple-1',
    name: 'Pete & Marcia',
    userId1: 'user-1',
    userId2: 'user-2',
    inviteCode: 'MOCK123',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
};

const MOCK_TASKS: Task[] = [
    {
        id: 'task-1',
        coupleId: 'couple-1',
        name: 'Wash Dishes',
        description: 'Load and unload the dishwasher',
        points: 10,
        createdBy: 'user-1',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isTemplate: true,
        status: 'active',
    },
    {
        id: 'task-2',
        coupleId: 'couple-1',
        name: 'Walk Dog',
        description: '30 minute walk around the block',
        points: 20,
        createdBy: 'user-2',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isTemplate: true,
        status: 'active',
    },
];

// In-memory state
let users = [...MOCK_USERS];
let couples = [MOCK_COUPLE];
let tasks = [...MOCK_TASKS];
let earnEvents: EarnEvent[] = [];
let spendRequests: SpendRequest[] = [];

// Helper to simulate network delay
const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

export const mockUserStorage = {
    async findById(id: string): Promise<User | null> {
        await delay();
        return users.find(u => u.id === id) || null;
    },
    async findByEmail(email: string): Promise<User | null> {
        await delay();
        return users.find(u => u.email === email) || null;
    },
    // Dev only: create a user on the fly if needed
    async create(email: string, name: string): Promise<User> {
        await delay();
        const newUser: User = {
            id: `user-${Date.now()}`,
            email,
            name,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        users.push(newUser);
        return newUser;
    }
};

export const mockCoupleStorage = {
    async create(couple: Omit<Couple, 'createdAt' | 'updatedAt'>): Promise<Couple> {
        await delay();
        const newCouple: Couple = {
            ...couple,
            id: `couple-${Date.now()}`,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };
        couples.push(newCouple);
        return newCouple;
    },
    async findById(id: string): Promise<Couple | null> {
        await delay();
        return couples.find(c => c.id === id) || null;
    },
    async findByInviteCode(inviteCode: string): Promise<Couple | null> {
        await delay();
        return couples.find(c => c.inviteCode === inviteCode) || null;
    },
    async findByUserId(userId: string): Promise<Couple | null> {
        await delay();
        return couples.find(c => c.userId1 === userId || c.userId2 === userId) || null;
    },
    async update(id: string, updates: Partial<Couple>): Promise<Couple | null> {
        await delay();
        const index = couples.findIndex(c => c.id === id);
        if (index === -1) return null;

        couples[index] = {
            ...couples[index],
            ...updates,
            updatedAt: new Date().toISOString(),
        };
        return couples[index];
    },
};

export const mockTaskStorage = {
    async create(task: Omit<Task, 'createdAt' | 'updatedAt'>): Promise<Task> {
        await delay();
        const newTask: Task = {
            ...task,
            id: `task-${Date.now()}`,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            status: task.status || 'draft',
        };
        tasks.push(newTask);
        return newTask;
    },
    async findByCoupleId(coupleId: string): Promise<Task[]> {
        await delay();
        return tasks
            .filter(t => t.coupleId === coupleId)
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },
    async findById(id: string): Promise<Task | null> {
        await delay();
        return tasks.find(t => t.id === id) || null;
    },
    async update(id: string, updates: Partial<Task>): Promise<Task | null> {
        await delay();
        const index = tasks.findIndex(t => t.id === id);
        if (index === -1) return null;

        tasks[index] = {
            ...tasks[index],
            ...updates,
            updatedAt: new Date().toISOString(),
        };
        return tasks[index];
    },
};

export const mockEarnEventStorage = {
    async create(event: Omit<EarnEvent, 'createdAt'>): Promise<EarnEvent> {
        await delay();
        const newEvent: EarnEvent = {
            ...event,
            id: `earn-${Date.now()}`,
            createdAt: new Date().toISOString(),
            status: event.status || 'approved',
        };
        earnEvents.push(newEvent);
        return newEvent;
    },
    async findByCoupleId(coupleId: string): Promise<EarnEvent[]> {
        await delay();
        return earnEvents
            .filter(e => e.coupleId === coupleId)
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },
    async update(id: string, updates: Partial<EarnEvent>): Promise<EarnEvent | null> {
        await delay();
        const index = earnEvents.findIndex(e => e.id === id);
        if (index === -1) return null;

        earnEvents[index] = {
            ...earnEvents[index],
            ...updates,
        };
        return earnEvents[index];
    },
};

export const mockSpendRequestStorage = {
    async create(request: Omit<SpendRequest, 'createdAt'>): Promise<SpendRequest> {
        await delay();
        const newRequest: SpendRequest = {
            ...request,
            id: `spend-${Date.now()}`,
            createdAt: new Date().toISOString(),
            status: request.status || 'pending',
        };
        spendRequests.push(newRequest);
        return newRequest;
    },
    async findByCoupleId(coupleId: string): Promise<SpendRequest[]> {
        await delay();
        return spendRequests
            .filter(s => s.coupleId === coupleId)
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },
    async update(id: string, updates: Partial<SpendRequest>): Promise<SpendRequest | null> {
        await delay();
        const index = spendRequests.findIndex(s => s.id === id);
        if (index === -1) return null;

        spendRequests[index] = {
            ...spendRequests[index],
            ...updates,
        };
        return spendRequests[index];
    },
};
