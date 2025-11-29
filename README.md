# Fitness Club API — Memberships & Services Module

Цей проєкт реалізує частину інформаційної системи фітнес-клубу, що включає керування абонементами (**Memberships**) та послугами (**Services**) з Many-to-Many зв’язком.

Проєкт побудовано на:

- Node.js + Express
- TypeScript
- TypeORM
- PostgreSQL

---

## 1. Реалізовані сутності та їхні зв’язки

### **Membership**

- `id: number`
- `name: string`
- `duration_months: number`
- `price: number`
- `status: string`
- `services: Service[]` — Many-to-Many

### **Service**

- `id: number`
- `name: string`
- `memberships: Membership[]` — Many-to-Many

### **Зв’язок**

```
Membership 1 --- * memberships_services * --- 1 Service
```

Тип зв’язку: **Many-to-Many**

---

## 2. API Ендпоінти

### **Memberships**

| Метод  | Ендпоінт          | Опис                     |
| ------ | ----------------- | ------------------------ |
| GET    | `/membership`     | Отримати всі абонементи  |
| GET    | `/membership/:id` | Отримати один абонемент  |
| POST   | `/membership`     | Створити новий абонемент |
| PUT    | `/membership/:id` | Оновити абонемент        |
| DELETE | `/membership/:id` | Видалити абонемент       |

---

## 3. Скриншоти Postman

![Memberships List](./screens/screen_1.png)

# Отримати всі абонементи

![Memberships List](./screens/screen_2.png)

# Помилка отримання

---

# 4. Архітектура

## 4.1 Middleware

```ts
interface ErrorValidation {
  [key: string]: string;
}

export const validatorCreate = async (req: Request, res: Response, next: NextFunction) => {
  let { name, duration_months, price, status } = req.body;
  const errorsValidation: ErrorValidation[] = [];

  const membershipRepository = getRepository(Membership);

  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    errorsValidation.push({
      name: 'Name is required and must be a non-empty string',
    });
  }

  if (duration_months === undefined || duration_months === null) {
    errorsValidation.push({
      duration_months: 'Duration (months) is required',
    });
  } else if (isNaN(duration_months)) {
    errorsValidation.push({
      duration_months: 'Duration must be a number',
    });
  } else if (Number(duration_months) <= 0) {
    errorsValidation.push({
      duration_months: 'Duration must be greater than 0',
    });
  }

  if (price === undefined || price === null) {
    errorsValidation.push({
      price: 'Price is required',
    });
  } else if (isNaN(price)) {
    errorsValidation.push({
      price: 'Price must be a number',
    });
  } else if (Number(price) <= 0) {
    errorsValidation.push({
      price: 'Price must be greater than 0',
    });
  }

  const allowedStatuses = ['active', 'inactive', 'archived', '', null];

  if (status && !allowedStatuses.includes(status)) {
    errorsValidation.push({
      status: `Invalid status. Allowed values: ${allowedStatuses.join(', ')}`,
    });
  }

  if (name) {
    const existingMembership = await membershipRepository.findOne({
      where: { name },
    });

    if (existingMembership) {
      errorsValidation.push({
        name: `Membership '${name}' already exists`,
      });
    }
  }

  if (errorsValidation.length > 0) {
    const customError = new CustomError(
      400,
      'Validation',
      'Membership update validation error',
      null,
      null,
      errorsValidation,
    );
    return next(customError);
  }

  return next();
};
```

---

## 4.2 Service Layer

```ts
class MembershipService {
  private membershipRepository = getRepository(Membership);
  private serviceRepository = getRepository(Service);

  async create(membershipData: {
    name: string;
    duration_months: number;
    price: number;
    status: string;
    serviceIds?: number[];
  }): Promise<Membership> {
    const membership = this.membershipRepository.create({
      name: membershipData.name,
      duration_months: membershipData.duration_months,
      price: membershipData.price,
      status: membershipData.status,
    });

    if (membershipData.serviceIds && membershipData.serviceIds.length > 0) {
      const services = await this.serviceRepository.findByIds(membershipData.serviceIds);
      membership.services = services;
    }

    await this.membershipRepository.save(membership);
    return membership;
  }

  async findOne(id: string): Promise<Membership | CustomError> {
    const membership = await this.membershipRepository.findOne({
      where: { id: Number(id) },
      relations: ['services'],
    });

    if (!membership) {
      return new CustomError(404, 'General', `Membership with id:${id} not found.`, ['Membership not found.']);
    }

    return membership;
  }

  async findAll(): Promise<Membership[]> {
    return await this.membershipRepository.find({
      relations: ['services'],
      order: { id: 'ASC' },
    });
  }

  async update(
    id: string,
    membershipData: {
      name: string;
      duration_months: number;
      price: number;
      status: string;
      serviceIds?: number[];
    },
  ): Promise<Membership | CustomError> {
    const membership = await this.membershipRepository.findOne({
      where: { id: Number(id) },
      relations: ['services'],
    });

    if (!membership) {
      return new CustomError(404, 'General', `Membership with id:${id} not found.`, ['Membership not found.']);
    }

    membership.name = membershipData.name;
    membership.duration_months = membershipData.duration_months;
    membership.price = membershipData.price;
    membership.status = membershipData.status;

    if (membershipData.serviceIds) {
      const services = await this.serviceRepository.findByIds(membershipData.serviceIds);
      membership.services = services;
    }

    await this.membershipRepository.save(membership);

    return membership;
  }

  async delete(id: string): Promise<CustomError | void> {
    const membership = await this.membershipRepository.findOne({ where: { id: Number(id) } });

    if (!membership) {
      return new CustomError(404, 'General', `Membership with id:${id} not found.`, ['Membership not found.']);
    }

    await this.membershipRepository.delete(id);
  }

  async addServiceToMembership(membershipId: string, serviceId: string) {
    const membership = await this.membershipRepository.findOne({
      where: { id: membershipId },
      relations: ['services'],
    });

    if (!membership) {
      throw new Error('Membership not found');
    }

    const service = await this.serviceRepository.findOne({ where: { id: serviceId } });
    if (!service) {
      throw new Error('Service not found');
    }

    membership.services.push(service);

    await this.membershipRepository.save(membership);

    return membership;
  }
}
```

---

## 5. DTO

```ts
export class MembershipResponseDTO {
  id: number;
  membershipName: string;
  durationMonths: number;
  price: number;
  status: string | null;
  services: Service[];

  constructor(membership: Membership) {
    this.id = membership.id;
    this.membershipName = membership.name;
    this.durationMonths = membership.duration_months;
    this.price = Number(membership.price);
    this.status = membership.status ?? null;
    this.services = membership.services ?? [];
  }
}
```

---

## 6. Запуск

```
npm install
npm run migration:run
npm run dev
```

---

## 7. Ліцензія

MIT License
