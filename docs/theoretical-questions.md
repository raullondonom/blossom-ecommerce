# Theoretical questions

## 1. How would you implement the Repository pattern in this project?

A repository hides how data is stored behind an interface that speaks the language of the business. Services ask for what they need and do not know about SQL, tables or connections.

I implemented it with Spring Data JPA, one repository per main entity: `UserRepository`, `ProductRepository` and `OrderRepository`. Each one is an interface, and Spring creates the implementation. I use three levels, from simple to specific:

1. **Method names** for direct queries, such as `findByEmail`.
2. **Specifications** for the product search, because its four filters are optional. `ProductSpecifications` adds only the criteria that were sent, instead of one method per combination.
3. **Explicit queries** when the behavior matters as much as the data. `findAllForUpdate` locks the products of an order, always by id:

```java
@Lock(LockModeType.PESSIMISTIC_WRITE)
@Query("select p from Product p where p.id in :ids order by p.id")
List<Product> findAllForUpdate(Collection<Long> ids);
```

`OrderItem` has no repository because it does not exist outside its order: saving the order saves its items.

Transactions belong to the services, since one operation can use several repositories. `OrderService.create` reads the user, locks the products and saves the order as a single unit.

The cost is that these interfaces extend `JpaRepository`, so the services still depend on Spring Data. For this size it is a good exchange. If the storage could change, I would define my own interfaces in the domain and implement them with Spring Data behind.

## 2. Differences between JPA and Hibernate, and when to use each

JPA (Jakarta Persistence) is a specification: it defines annotations such as `@Entity`, the `EntityManager`, the JPQL language and how they must behave. It contains no engine. Hibernate is an implementation of that specification, and it adds features of its own. EclipseLink is another implementation.

In practice they are used together: the code is written against JPA, and Hibernate does the work. In this project the entities are mapped only with `jakarta.persistence` annotations, including the inheritance of products (`@Inheritance`, `@DiscriminatorColumn`). The stock lock, in the repository, also uses a JPA type (`LockModeType`). Hibernate ORM appears only in the configuration, where `ddl-auto: update` makes it create the tables. Spring Data JPA is a third layer on top, which creates the repositories.

**I use the JPA API by default.** It covers most needs, any Java developer knows it, and it keeps the option of changing the implementation, although that rarely happens.

**I use Hibernate features directly when they solve a real problem** that JPA does not cover well. Examples are `@BatchSize` to avoid one query per row, `@Formula` for calculated columns, `@TenantId` to separate the data of several customers, or `StatelessSession` for large imports. I keep them in few places, because each one ties the project to Hibernate.

In both cases it is necessary to know what Hibernate executes. Lazy relations can cause one query per order in a list, so the order history loads its items in a single query with `@EntityGraph`, which is standard JPA behind a Spring annotation.

## 3. What advantages does React offer compared to other frontend frameworks?

React is a library for building interfaces, not a complete framework. Most of its advantages, and its main cost, come from that.

- **Components are functions.** The screen is a result of the data, as in Angular and Vue, but here a component is just a function that returns its markup, so small pieces are easy to combine. In this project the screens that load data share `useRequest`, which starts, cancels and repeats requests, and the messages in `PageStates`.
- **It is mostly JavaScript.** Conditions and lists use the language itself, while Angular and Vue have their own template syntax. The standard TypeScript compiler checks the markup too; the others need their own tools for that.
- **Freedom to choose.** I took Redux Toolkit for shared state, React Router for navigation and Material UI for the design, and only what the project needs.
- **Community.** It is widely used, so libraries, documentation and developers are easy to find. React Native also allows using the same knowledge in mobile applications.

The cost is that the team must make decisions that Angular already includes, such as forms, HTTP and structure, and keep those libraries up to date. Effects also need care: `StrictMode` revealed a mistake of this kind in the cart.

I would choose Angular for a large organization that wants the same structure in every project, Vue for a gradual adoption with a simple syntax, and React when flexibility and its community matter most, as in a shop with a lot of interaction.

## 4. How would you organize your time over 2 days to deliver this assignment?

I would start with what is worth most and has the most risk, and keep something that can be delivered at the end of each block. That was my target. The weekend went differently, because the holidays and personal commitments left me less time than I had planned.

| | Target plan | What really happened |
|---|---|---|
| Day 1 | Data model and API contract, then the backend: login, products, orders, stock and tests | Very little time for the project |
| Day 2 | Frontend, remaining tests, Docker, README and two free hours | Almost everything: design around midday, backend in the afternoon, frontend in the evening, then Docker and documentation until around midnight |

The dates in the commit history show it. The days changed, but the order did not, and that is what made it possible:

- **The API contract came first**, so the frontend did not have to guess what the backend returns.
- **Each part had to work before starting the next one.** Basic tests came with the features, and the rare cases at the end of each block.
- **I knew what to leave out.** The demo has screenshots instead of a video. I would never drop the tests, the README or the basic flow of buying a product.

The cost was the margin: the two free hours disappeared, and a serious problem at the end of the day would have forced me to cut something else.
