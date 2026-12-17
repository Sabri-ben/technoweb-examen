"use server"

import { db } from "@/db"
import { usersTable } from "@/db/schema"
import { eq, extractExtendedColumnType } from "drizzle-orm"
import { compare } from "bcryptjs"
import { createSession } from "@/lib/session"
import { redirect } from "next/navigation"

export async function loginUser(formData: FormData) {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase()

  const password = String(formData.get("password") ?? "")

  if (!email || !password || Buffer.byteLength(password, "utf8") > 72) {
    redirect("/login?error=invalid")
  }

  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, email))
    .limit(1)

  if (!user) {
    redirect("/login?error=invalid")
  }

  const validPassword = await compare(password, user.passwordHash)

  if (!validPassword) {
    redirect("/login?error=invalid")
  }

  await createSession(user.id)

  redirect("/")
}

// ==================================================
// ÉTAPE 1 — CRÉER LA BASE DE DONNÉES : db/schema.ts
// ==================================================
//
// OÙ ALLER ?
//
// VS Code > db > schema.ts
//
// C'est dans ce fichier que je définis :
// - Les tables de ma base de données.
// - Les colonnes de chaque table.
// - Les types et les contraintes de chaque colonne.
//
// ==================================================
// 1. LIRE L'ÉNONCÉ DU PROFESSEUR
// ==================================================
//
// Partie 2 : Contexte.
// --> Pour savoir quelles tables je dois créer.
//
// Partie 3 : Données à stocker.
// --> Pour savoir quelles colonnes je dois créer.
//
// Partie 5 : Contraintes techniques.
// --> Pour savoir quelles technologies utiliser.
//
// ==================================================
// 2. CRÉER MA TABLE
// ==================================================
//
// EXEMPLE : le professeur demande une bibliothèque.
//
// import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core"
//
// export const booksTable = pgTable("books", {
//   id: serial().primaryKey(),
//   title: text().notNull(),
//   author: text().notNull(),
//   summary: text().notNull(),
//   createdAt: timestamp().defaultNow().notNull(),
// })
//
// CE QUE JE DOIS MODIFIER SELON LE SUJET :
//
// Si le professeur demande une bibliothèque :
// booksTable = pgTable("books", { ... })
//
// Si le professeur demande un magasin :
// productsTable = pgTable("products", { ... })
//
// Si le professeur demande une école :
// studentsTable = pgTable("students", { ... })
//
// Si le professeur demande une agence de voyage :
// tripsTable = pgTable("trips", { ... })
//
// Ensuite, je remplace les colonnes par celles
// demandées dans l'énoncé.
//
// ==================================================
// 3. QUEL CODE UTILISER POUR CHAQUE COLONNE ?
// ==================================================
//
// SI LE PROF DEMANDE UN IDENTIFIANT :
//
// id: serial().primaryKey(),
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UN NOM, TITRE, AUTEUR :
//
// name: text().notNull(),
// title: text().notNull(),
// author: text().notNull(),
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UNE DESCRIPTION OU UN RÉSUMÉ :
//
// description: text().notNull(),
// summary: text().notNull(),
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UN TEXTE LIMITÉ À 100 CARACTÈRES :
//
// title: varchar({ length: 100 }).notNull(),
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UN NOMBRE ENTIER :
//
// quantity: integer().notNull(),
// age: integer().notNull(),
// rooms: integer().notNull(),
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UN PRIX :
//
// price: numeric({ precision: 10, scale: 2 }).notNull(),
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UNE DATE :
//
// departureDate: date().notNull(),
// returnDate: date().notNull(),
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UNE DATE ET UNE HEURE :
//
// appointmentAt: timestamp().notNull(),
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UNE DATE DE CRÉATION AUTOMATIQUE :
//
// createdAt: timestamp().defaultNow().notNull(),
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UNE VALEUR OUI / NON :
//
// available: boolean().notNull(),
//
// ==================================================
// 4. AJOUTER LES CONTRAINTES DEMANDÉES
// ==================================================
//
// SI LE CHAMP EST OBLIGATOIRE :
//
// name: text().notNull(),
//
// SI LE CHAMP EST FACULTATIF :
//
// name: text(),
//
// SI LE CHAMP DOIT ÊTRE UNIQUE :
//
// email: text().notNull().unique(),
//
// SI LE CHAMP A UNE VALEUR PAR DÉFAUT :
//
// quantity: integer().default(1).notNull(),
//
// SI UNE CASE EST DÉCOCHÉE PAR DÉFAUT :
//
// available: boolean().default(false).notNull(),
//
// ATTENTION :
// notNull() empêche une valeur NULL,
// mais n'empêche pas un texte vide.
// Pour un formulaire obligatoire, utiliser aussi required.
//
// ==================================================
// 5. SI LE PROF DEMANDE PLUSIEURS TABLES
// ==================================================
//
// CAS 1 : UNE SEULE TABLE.
//
// Exemple : le professeur demande des livres avec
// le nom de leur auteur.
//
// Je crée seulement la table books.
//
// export const booksTable = pgTable("books", {
//   id: serial().primaryKey(),
//   title: text().notNull(),
//   author: text().notNull(),
// })
//
// Pas besoin de créer une table authors.
//
// --------------------------------------------------
//
// CAS 2 : DEUX TABLES AVEC UNE RELATION.
//
// Exemple : le professeur demande de gérer les auteurs
// séparément et d'associer plusieurs livres à un auteur.
//
// Je crée d'abord la table authors :
//
// export const authorsTable = pgTable("authors", {
//   id: serial().primaryKey(),
//   name: text().notNull(),
// })
//
// Ensuite, je crée la table books :
//
// export const booksTable = pgTable("books", {
//   id: serial().primaryKey(),
//   title: text().notNull(),
//   authorId: integer()
//     .notNull()
//     .references(() => authorsTable.id),
// })
//
// authorId permet de savoir à quel auteur
// appartient chaque livre.
//
// Exemple :
//
// Table authors :
// id = 1 | name = Victor Hugo
//
// Table books :
// id = 1 | title = Les Misérables | authorId = 1
// id = 2 | title = Notre-Dame de Paris | authorId = 1
//
// Les deux livres appartiennent au même auteur.
//
// RÈGLE À RETENIR :
//
// La clé étrangère se trouve du côté où il peut
// y avoir plusieurs éléments.
//
// ==================================================
// 6. SI LE PROF NE DEMANDE PAS D'AUTHENTIFICATION
// ==================================================
//
// Dans MonVoyage, nous avions les tables :
//
// tripsTable
// usersTable
// sessionsTable
// reservationsTable
//
// Si le nouveau sujet ne demande ni connexion
// ni réservation, je ne conserve pas ces tables.
//
// Je crée uniquement les tables demandées.
//
// Attention : il faudra ensuite supprimer ou adapter
// les pages et fichiers qui utilisent les anciennes tables.
//
// ==================================================
// 7. VÉRIFIER LES IMPORTS EN HAUT DU FICHIER
// ==================================================
//
// Tous les types viennent de "drizzle-orm/pg-core".
//
// Exemple avec tous les types courants :
//
// import {
//   pgTable,
//   serial,
//   text,
//   varchar,
//   integer,
//   numeric,
//   date,
//   timestamp,
//   boolean,
// } from "drizzle-orm/pg-core"
//
// Je conserve uniquement les imports que j'utilise.
//
// Exemple : si ma table contient uniquement
// serial(), text() et timestamp(), j'écris :
//
// import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core"
//
// ==================================================
// 8. ENREGISTRER ET CRÉER LA BASE DE DONNÉES
// ==================================================
//
// Enregistrer schema.ts avec CTRL + S.
//
// Attention : ne pas encore lancer les migrations
// si les fichiers suivants ne sont pas adaptés :
//
// - docker-compose.yaml
// - .env
// - drizzle.config.ts
//
// Je dois d'abord vérifier que je travaille avec
// la nouvelle base de données et non celle de MonVoyage.
//
// Une fois la nouvelle base configurée :
//
// docker compose up -d db
//
// npx drizzle-kit generate
// --> Génère les instructions SQL à partir de schema.ts.
//
// npx drizzle-kit migrate
// --> Applique les instructions SQL dans PostgreSQL.
//
// ==================================================
// RÉSUMÉ RAPIDE — CE QUE JE DOIS FAIRE
// ==================================================
//
// 1. Ouvrir db/schema.ts.
//
// 2. Lire les données demandées dans l'énoncé.
//
// 3. Supprimer les anciennes tables inutiles.
//
// 4. Créer les nouvelles tables.
//
// 5. Ajouter les colonnes demandées.
//
// 6. Choisir le type de chaque colonne.
//
// 7. Ajouter les contraintes demandées.
//
// 8. Adapter les imports.
//
// 9. Enregistrer avec CTRL + S.
//
// 10. Faire les migrations lorsque la nouvelle
//     base de données est correctement configurée.
//
// ==================================================

//le code devient:

//import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core"

//export const booksTable = pgTable("books", {
//  id: serial().primaryKey(),
//  title: text().notNull(),
// author: text().notNull(),
//  summary: text().notNull(),
//  createdAt: timestamp().defaultNow().notNull(),
//})

//"use server"

//import { db } from "@/db"
//import { booksTable } from "@/db/schema"
//import { eq } from "drizzle-orm"
//import { revalidatePath } from "next/cache"
//import { redirect } from "next/navigation"

//function readBook(formData: FormData) {
//  const title = String(formData.get("title") ?? "").trim()
//  const author = String(formData.get("author") ?? "").trim()
//  const summary = String(formData.get("summary") ?? "").trim()

//  return {
//    title,
//    author,
//    summary,
//  }
//}

//export async function createBook(formData: FormData) {
//  await db.insert(booksTable).values(readBook(formData))

//  revalidatePath("/")
//  redirect("/")
//}

//export async function updateBook(id: number, formData: FormData) {
//  await db
//    .update(booksTable)
//    .set(readBook(formData))
//    .where(eq(booksTable.id, id))

//  revalidatePath("/")
//  revalidatePath(`/books/${id}`)
//  revalidatePath(`/books/${id}/edit`)

//  redirect(`/books/${id}`)
//}

//export async function deleteBook(id: number) {
//  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
//    throw new Error("Livre invalide")
//  }

//  await db.delete(booksTable).where(eq(booksTable.id, id))

//  revalidatePath("/")
//  revalidatePath(`/books/${id}`)

//  redirect("/")
//}

// ==================================================
// ÉTAPE 2 — CRÉER LES ACTIONS : actions.ts
// ==================================================
//
// À QUOI SERT CE FICHIER ?
//
// Il permet de modifier les données dans PostgreSQL.
//
// AJOUTER   = db.insert()
// MODIFIER  = db.update()
// SUPPRIMER = db.delete()
//
// Pour AFFICHER les données, on utilise db.select()
// généralement directement dans les fichiers page.tsx.
//
// ==================================================
// 1. OÙ ALLER DANS VS CODE ?
// ==================================================
//
// VS Code > app > voyages
//
// Renommer le dossier voyages selon le nouveau sujet.
//
// Bibliothèque     --> books
// Magasin          --> products
// École            --> students
// Agence de voyage --> voyages
//
// Exemple pour une bibliothèque :
//
// app/
//   books/
//     actions.ts
//     new/
//       page.tsx
//     [id]/
//       page.tsx
//       edit/
//         page.tsx
//
// Si actions.ts n'existe pas :
//
// Clic droit sur books > New File > actions.ts
//
// ==================================================
// 2. QUELLES PARTIES DE L'ÉNONCÉ LIRE ?
// ==================================================
//
// Partie 2 : Contexte.
// --> Pour savoir si une authentification est demandée.
//
// Partie 3 : Données à stocker.
// --> Pour savoir quels champs récupérer du formulaire.
//
// Partie 4 : Pages à réaliser.
// --> Pour savoir quelles actions créer et vers
//     quelles pages rediriger l'utilisateur.
//
// Partie 5 : Contraintes techniques.
// --> Pour savoir quelles méthodes utiliser.
//
// ==================================================
// 3. EXEMPLE COMPLET : ACTIONS.TS POUR UNE BIBLIOTHÈQUE
// ==================================================
//
// "use server"
//
// import { db } from "@/db"
// import { booksTable } from "@/db/schema"
// import { eq } from "drizzle-orm"
// import { revalidatePath } from "next/cache"
// import { redirect } from "next/navigation"
//
//
// function readBook(formData: FormData) {
//   const title = String(formData.get("title") ?? "").trim()
//   const author = String(formData.get("author") ?? "").trim()
//   const summary = String(formData.get("summary") ?? "").trim()
//
//   return { title, author, summary }
// }
//
//
// export async function createBook(formData: FormData) {
//   await db.insert(booksTable).values(readBook(formData))
//
//   revalidatePath("/")
//   redirect("/")
// }
//
//
// export async function updateBook(id: number, formData: FormData) {
//   await db
//     .update(booksTable)
//     .set(readBook(formData))
//     .where(eq(booksTable.id, id))
//
//   revalidatePath("/")
//   revalidatePath(`/books/${id}`)
//   revalidatePath(`/books/${id}/edit`)
//
//   redirect(`/books/${id}`)
// }
//
//
// export async function deleteBook(id: number) {
//   await db.delete(booksTable).where(eq(booksTable.id, id))
//
//   revalidatePath("/")
//   revalidatePath(`/books/${id}`)
//
//   redirect("/")
// }
//
// ==================================================
// 4. COMMENT ADAPTER LES IMPORTS AU NOUVEAU SUJET ?
// ==================================================
//
// Regarder le nom de ma table dans db/schema.ts.
//
// SI BIBLIOTHÈQUE :
//
// import { booksTable } from "@/db/schema"
//
// SI MAGASIN :
//
// import { productsTable } from "@/db/schema"
//
// SI ÉCOLE :
//
// import { studentsTable } from "@/db/schema"
//
// SI AGENCE DE VOYAGE :
//
// import { tripsTable } from "@/db/schema"
//
// Les autres imports restent généralement identiques.
//
// Toujours conserver "use server" en haut du fichier.
//
// ==================================================
// 5. COMMENT MODIFIER LA FONCTION READBOOK ?
// ==================================================
//
// Cette fonction récupère les informations
// que l'utilisateur écrit dans le formulaire.
//
// Je regarde les colonnes de mon schema.ts.
//
// Exemple :
//
// title: text().notNull(),
// author: text().notNull(),
// summary: text().notNull(),
//
// Je récupère donc ces trois champs :
//
// function readBook(formData: FormData) {
//   const title = String(formData.get("title") ?? "").trim()
//   const author = String(formData.get("author") ?? "").trim()
//   const summary = String(formData.get("summary") ?? "").trim()
//
//   return { title, author, summary }
// }
//
// Si le professeur demande un magasin avec
// un nom, un prix et une quantité :
//
// function readProduct(formData: FormData) {
//   const name = String(formData.get("name") ?? "").trim()
//   const price = String(formData.get("price") ?? "")
//   const quantity = Number(formData.get("quantity"))
//
//   return { name, price, quantity }
// }
//
// JE DOIS DONC MODIFIER :
//
// - Le nom de la fonction.
// - Les variables.
// - Les noms dans formData.get().
// - Les variables dans return.
//
// ==================================================
// 6. QUEL CODE UTILISER SELON LE TYPE DE DONNÉE ?
// ==================================================
//
// SI LE PROF DEMANDE UN TEXTE :
//
// const name = String(formData.get("name") ?? "").trim()
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UN NOMBRE ENTIER :
//
// const quantity = Number(formData.get("quantity"))
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UN PRIX DÉCIMAL :
//
// const price = String(formData.get("price") ?? "")
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UNE DATE :
//
// const departureDate = String(formData.get("departureDate") ?? "")
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UNE CASE À COCHER OUI/NON :
//
// const available = formData.get("available") === "on"
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UNE CLÉ ÉTRANGÈRE :
//
// const authorId = Number(formData.get("authorId"))
//
// --------------------------------------------------
//
// ATTENTION :
//
// Les nombres, les dates et les identifiants
// doivent être vérifiés avant l'enregistrement.
//
// Number("") et Number(null) donnent 0.
// Vérifier aussi que le champ n'est pas vide.
//
// Ne pas récupérer id si celui-ci est auto-incrémenté.
//
// Ne pas récupérer createdAt si celui-ci est automatique.
//
// Les noms doivent correspondre entre :
//
// schema.ts
// actions.ts
// Le formulaire (attribut name).
//
// Exemple :
//
// schema.ts : title: text().notNull()
//
// actions.ts : formData.get("title")
//
// Formulaire : <input name="title" required />
//
// ==================================================
// 7. SI LE PROF DEMANDE D'AJOUTER UN ÉLÉMENT
// ==================================================
//
// UTILISER db.insert().
//
// Exemple pour une bibliothèque :
//
// export async function createBook(formData: FormData) {
//   await db.insert(booksTable).values(readBook(formData))
//
//   revalidatePath("/")
//   redirect("/")
// }
//
// Exemple pour un magasin :
//
// export async function createProduct(formData: FormData) {
//   await db.insert(productsTable).values(readProduct(formData))
//
//   revalidatePath("/")
//   redirect("/")
// }
//
// CE QUE JE DOIS MODIFIER :
//
// createBook   --> createProduct
// booksTable   --> productsTable
// readBook     --> readProduct
//
// db.insert() et values() restent identiques.
//
// ==================================================
// 8. SI LE PROF DEMANDE DE MODIFIER UN ÉLÉMENT
// ==================================================
//
// UTILISER db.update().
//
// Exemple :
//
// export async function updateBook(id: number, formData: FormData) {
//   await db
//     .update(booksTable)
//     .set(readBook(formData))
//     .where(eq(booksTable.id, id))
//
//   revalidatePath("/")
//   revalidatePath(`/books/${id}`)
//   revalidatePath(`/books/${id}/edit`)
//
//   redirect(`/books/${id}`)
// }
//
// EXPLICATION :
//
// update(booksTable)
// --> Quelle table modifier ?
//
// set(readBook(formData))
// --> Quelles nouvelles données enregistrer ?
//
// where(eq(booksTable.id, id))
// --> Quel livre modifier ?
//
// Si id = 5, je modifie uniquement le livre 5.
//
// CE QUE JE DOIS MODIFIER SELON LE SUJET :
//
// updateBook   --> updateProduct
// booksTable   --> productsTable
// readBook     --> readProduct
// /books/      --> /products/
//
// ATTENTION :
//
// Ne jamais supprimer where().
// Sinon, je risque de modifier toute la table.
//
// ==================================================
// 9. SI LE PROF DEMANDE DE SUPPRIMER UN ÉLÉMENT
// ==================================================
//
// UTILISER db.delete().
//
// Exemple :
//
// export async function deleteBook(id: number) {
//   await db.delete(booksTable).where(eq(booksTable.id, id))
//
//   revalidatePath("/")
//   revalidatePath(`/books/${id}`)
//
//   redirect("/")
// }
//
// EXPLICATION :
//
// delete(booksTable)
// --> Dans quelle table supprimer ?
//
// where(eq(booksTable.id, id))
// --> Quel livre supprimer ?
//
// Si id = 5, je supprime uniquement le livre 5.
//
// CE QUE JE DOIS MODIFIER SELON LE SUJET :
//
// deleteBook   --> deleteProduct
// booksTable   --> productsTable
// /books/      --> /products/
//
// ATTENTION :
//
// Ne jamais supprimer where().
// Sinon, je risque de supprimer toute la table.
//
// ==================================================
// 10. COMMENT CHOISIR LES REDIRECTIONS ?
// ==================================================
//
// Regarder la partie 4 de l'énoncé.
//
// redirect() = vers quelle page envoyer l'utilisateur ?
//
// SI LE PROF DEMANDE DE REVENIR À L'ACCUEIL :
//
// redirect("/")
//
// SI LE PROF DEMANDE DE REVENIR À LA LISTE DES PRODUITS :
//
// redirect("/products")
//
// SI LE PROF DEMANDE DE REVENIR À LA FICHE DU LIVRE :
//
// redirect(`/books/${id}`)
//
// SI LE PROF DEMANDE DE REVENIR À LA FICHE DU PRODUIT :
//
// redirect(`/products/${id}`)
//
// ATTENTION :
//
// Après une création, si je veux rediriger vers
// le nouvel élément, je dois récupérer son id
// avec returning().
//
// Exemple :
//
// const [book] = await db
//   .insert(booksTable)
//   .values(readBook(formData))
//   .returning({ id: booksTable.id })
//
// revalidatePath("/")
// redirect(`/books/${book.id}`)
//
// ==================================================
// 11. COMMENT UTILISER REVALIDATEPATH ?
// ==================================================
//
// revalidatePath() permet d'actualiser les pages
// après une modification de la base de données.
//
// POUR ACTUALISER L'ACCUEIL :
//
// revalidatePath("/")
//
// POUR ACTUALISER LA LISTE DES PRODUITS :
//
// revalidatePath("/products")
//
// POUR ACTUALISER LA FICHE D'UN LIVRE :
//
// revalidatePath(`/books/${id}`)
//
// POUR ACTUALISER LA PAGE DE MODIFICATION :
//
// revalidatePath(`/books/${id}/edit`)
//
// RÈGLE À RETENIR :
//
// 1. Modifier la base de données.
// 2. Actualiser les pages concernées.
// 3. Rediriger l'utilisateur.
//
// Toujours mettre revalidatePath AVANT redirect.
//
// ==================================================
// 12. SI LE PROF DEMANDE UNE VALIDATION
// ==================================================
//
// SI UN TEXTE EST OBLIGATOIRE :
//
// if (!name) {
//   throw new Error("Nom obligatoire")
// }
//
// SI UN NOMBRE DOIT ÊTRE ENTIER ET POSITIF :
//
// if (!Number.isInteger(quantity) || quantity <= 0) {
//   throw new Error("Quantité invalide")
// }
//
// SI UN PRIX DOIT ÊTRE POSITIF :
//
// if (!Number.isFinite(Number(price)) || Number(price) <= 0) {
//   throw new Error("Prix invalide")
// }
//
// SI UN IDENTIFIANT DOIT ÊTRE VALIDE :
//
// if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
//   throw new Error("Identifiant invalide")
// }
//
// Placer cette vérification au début de updateBook
// et deleteBook pour un identifiant de type serial.
//
// SI LE PROF PRÉCISE QUE REQUIRED SUFFIT :
//
// Ajouter required dans les champs du formulaire.
//
// Exemple :
//
// <input name="title" required />
//
// Dans une vraie application, il faut également
// vérifier les données côté serveur.
//
// ==================================================
// 13. SI LE PROF NE DEMANDE PAS D'AUTHENTIFICATION
// ==================================================
//
// Dans MonVoyage, certaines actions utilisent :
//
// await requireUser()
//
// Si aucune authentification n'est demandée :
//
// Supprimer cette instruction.
//
// Supprimer également l'import de requireUser.
//
// Si une authentification est demandée :
//
// Conserver et adapter les vérifications d'accès
// selon les consignes du professeur.
//
// ==================================================
// 14. VÉRIFICATION FINALE
// ==================================================
//
// Enregistrer avec CTRL + S.
//
// Vérifier :
//
// - Les imports correspondent à schema.ts.
// - Les champs correspondent à schema.ts.
// - Les champs correspondent au formulaire.
// - Les noms des fonctions sont corrects.
// - Les redirections correspondent aux nouvelles pages.
// - revalidatePath est placé avant redirect.
// - update et delete contiennent where().
//
// Lorsque les autres fichiers sont également adaptés,
// vérifier dans le terminal :
//
// npx tsc --noEmit
//
// ==================================================
// RÉSUMÉ RAPIDE — CE QUE JE DOIS FAIRE
// ==================================================
//
// 1. Renommer le dossier voyages selon le sujet.
//
// 2. Ouvrir actions.ts.
//
// 3. Modifier l'import de la table.
//
// 4. Modifier readBook avec les champs de schema.ts.
//
// 5. Adapter createBook pour ajouter.
//
// 6. Adapter updateBook pour modifier.
//
// 7. Adapter deleteBook pour supprimer.
//
// 8. Modifier les chemins de revalidatePath.
//
// 9. Modifier les chemins de redirect.
//
// 10. Adapter l'authentification si nécessaire.
//
// ==================================================
// LES COMMANDES À CONNAÎTRE ABSOLUMENT
// ==================================================
//
// db.insert() = AJOUTER
//
// db.select() = AFFICHER
//
// db.update() = MODIFIER
//
// db.delete() = SUPPRIMER
//
// values() = données à ajouter.
//
// set() = nouvelles données à enregistrer.
//
// where() = élément concerné.
//
// eq() = condition d'égalité.
//
// revalidatePath() = actualiser une page.
//
// redirect() = rediriger vers une page.
//
// ==================================================
// LES ERREURS À NE PAS FAIRE
// ==================================================
//
// Ne pas oublier "use server".
//
// Ne pas utiliser "use client".
//
// Ne pas utiliser db.query si l'énoncé l'interdit.
//
// Ne jamais oublier where() dans update et delete.
//
// Ne jamais mettre redirect avant revalidatePath.
//
// Ne pas conserver les anciens noms de MonVoyage
// si le nouveau sujet est différent.
//
// ==================================================

//le code devient:

//"use server"

//import { db } from "@/db"
//import { booksTable } from "@/db/schema"
//import { eq } from "drizzle-orm"
//import { revalidatePath } from "next/cache"
//import { redirect } from "next/navigation"

//function readBook(formData: FormData) {
//  const title = String(formData.get("title") ?? "").trim()
//  const author = String(formData.get("author") ?? "").trim()
//  const summary = String(formData.get("summary") ?? "").trim()

//  return {
//    title,
//    author,
//    summary,
//  }
//}

//export async function createBook(formData: FormData) {
//  await db.insert(booksTable).values(readBook(formData))

//  revalidatePath("/")
//  redirect("/")
//}

//export async function updateBook(id: number, formData: FormData) {
//  await db
//    .update(booksTable)
//    .set(readBook(formData))
//    .where(eq(booksTable.id, id))

//  revalidatePath("/")
//  revalidatePath(`/books/${id}`)
//  revalidatePath(`/books/${id}/edit`)

//  redirect(`/books/${id}`)
//}

//export async function deleteBook(id: number) {
//  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
//    throw new Error("Livre invalide")
//  }

//  await db.delete(booksTable).where(eq(booksTable.id, id))

//  revalidatePath("/")
//  revalidatePath(`/books/${id}`)

//  redirect("/")
//}

//- Clic droit sur TripForm.tsx. - Clique sur Rename. - Écris BookForm.tsx. - Appuie sur Entrée. - Ouvre le fichier et fais Ctrl + A. Si le fichier n'existe pas, clic droit sur components → New File → BookForm.tsx

//import type { booksTable } from "@/db/schema"
//import Button from "@/components/Button"

//type Book = typeof booksTable.$inferSelect

//type BookFormProps = {
//  action: (formData: FormData) => Promise<void>
//  book?: Book
//}

//const inputStyle =
//  "mt-2 w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-4 text-gray-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"

//const labelStyle = "block text-sm font-bold text-[#05203c]"

//export default function BookForm({ action, book }: BookFormProps) {
//  return (
//    <form
//      action={action}
//      className="space-y-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm md:p-10"
//    >
//      <div>
//        <h2 className="text-xl font-extrabold text-[#05203c]">
//          Informations générales
//        </h2>
//        <p className="mt-2 text-sm text-gray-500">
//          Renseignez les informations de votre livre.
//        </p>
//      </div>

//      <div className="grid gap-6 md:grid-cols-2">
//        <div>
//          <label htmlFor="title" className={labelStyle}>
//            Titre
//          </label>
//         <input
//            id="title"
//            name="title"
//            type="text"
//            defaultValue={book?.title}
//            placeholder="Ex : Le Petit Prince"
//            className={inputStyle}
//            required
//          />
//        </div>

//        <div>
//          <label htmlFor="author" className={labelStyle}>
//            Auteur
//          </label>
//         <input
//           id="author"
//            name="author"
//            type="text"
//            defaultValue={book?.author}
//            placeholder="Ex : Victor Hugo"
//            className={inputStyle}
//            required
//          />
//        </div>
//      </div>

//      <div>
//        <label htmlFor="summary" className={labelStyle}>
//          Résumé
//        </label>
//        <textarea
//          id="summary"
//          name="summary"
//          defaultValue={book?.summary}
//          placeholder="Rédigez le résumé du livre..."
//          rows={5}
//          className={inputStyle}
//          required
//        />
//      </div>

//      <div className="border-t pt-6">
//        <Button>
//         {book ? "Enregistrer les modifications" : "Ajouter le livre"}
//        </Button>
//      </div>
//    </form>
//  )
//}

// ==================================================
// ÉTAPE 3 — CRÉER LE FORMULAIRE : BookForm.tsx
// ==================================================
//
// À QUOI SERT CE FICHIER ?
//
// Il permet à l'utilisateur de remplir les informations
// pour ajouter ou modifier un élément.
//
// schema.ts  --> Définit les données à stocker.
// BookForm   --> Permet de saisir les données.
// actions.ts --> Enregistre les données dans PostgreSQL.
//
// ==================================================
// 1. OÙ ALLER DANS VS CODE ?
// ==================================================
//
// VS Code > components > TripForm.tsx
//
// Clic droit > Rename.
//
// Selon le sujet du professeur :
//
// Bibliothèque     --> BookForm.tsx
// Magasin          --> ProductForm.tsx
// École            --> StudentForm.tsx
// Agence de voyage --> TripForm.tsx
//
// Si le fichier n'existe pas :
//
// Clic droit sur components > New File > BookForm.tsx.
//
// ==================================================
// 2. QUELLES PARTIES DE L'ÉNONCÉ LIRE ?
// ==================================================
//
// Partie 3 : Données à stocker.
// --> Pour savoir quels champs mettre dans le formulaire.
//
// Partie 4 : Pages à réaliser.
// --> Pour savoir si le formulaire doit permettre
//     l'ajout et la modification.
//
// Partie 5 : Contraintes techniques.
// --> Pour connaître les règles à respecter.
//
// ==================================================
// 3. MODIFIER LE DÉBUT DU FICHIER
// ==================================================
//
// Exemple pour une bibliothèque :
//
// import type { booksTable } from "@/db/schema"
// import Button from "@/components/Button"
//
// type Book = typeof booksTable.$inferSelect
//
// type BookFormProps = {
//   action: (formData: FormData) => Promise<void>
//   book?: Book
// }
//
// EXPLICATION :
//
// booksTable --> La table définie dans schema.ts.
//
// Book --> Le type contenant les données d'un livre.
//
// action --> La fonction à exécuter quand on valide.
//
// book? --> Le livre existant, si on veut le modifier.
//
// SI LE PROF DEMANDE UN MAGASIN :
//
// Remplacer :
//
// booksTable    --> productsTable
// Book          --> Product
// book          --> product
// BookForm      --> ProductForm
// BookFormProps --> ProductFormProps
//
// ==================================================
// 4. CONSERVER LA STRUCTURE DU FORMULAIRE
// ==================================================
//
// export default function BookForm({
//   action,
//   book,
// }: BookFormProps) {
//   return (
//     <form action={action}>
//
//       MES CHAMPS ICI
//
//       <Button>
//         {book ? "Enregistrer les modifications" : "Ajouter le livre"}
//       </Button>
//
//     </form>
//   )
// }
//
// Ne pas modifier le principe de action={action}.
//
// Cela permet d'utiliser le même formulaire
// pour createBook et updateBook.
//
// ==================================================
// 5. COMMENT SAVOIR QUELS CHAMPS CRÉER ?
// ==================================================
//
// Regarder db/schema.ts et les données de l'énoncé.
//
// Exemple :
//
// title: text().notNull(),
// author: text().notNull(),
// summary: text().notNull(),
//
// Je dois donc créer trois champs :
//
// Titre
// Auteur
// Résumé
//
// Je supprime les anciens champs de MonVoyage
// qui ne sont plus nécessaires.
//
// Je ne crée pas de champ pour :
//
// id        --> S'il est auto-incrémenté.
// createdAt --> Si la date est automatique.
//
// ==================================================
// 6. SI LE PROF DEMANDE UN TEXTE COURT
// ==================================================
//
// Exemple : titre, nom, prénom, auteur, destination.
//
// <div>
//   <label htmlFor="title" className={labelStyle}>
//     Titre
//   </label>
//   <input
//     id="title"
//     name="title"
//     type="text"
//     defaultValue={book?.title}
//     className={inputStyle}
//     required
//   />
// </div>
//
// SI LE PROF DEMANDE UN AUTEUR :
//
// Remplacer title par author.
// Remplacer Titre par Auteur.
//
// SI LE PROF DEMANDE UN PRÉNOM :
//
// Remplacer title par firstName.
// Remplacer Titre par Prénom.
//
// ==================================================
// 7. SI LE PROF DEMANDE UN TEXTE LONG
// ==================================================
//
// Exemple : résumé, description, commentaire.
//
// <div>
//   <label htmlFor="summary" className={labelStyle}>
//     Résumé
//   </label>
//   <textarea
//     id="summary"
//     name="summary"
//     defaultValue={book?.summary}
//     className={inputStyle}
//     rows={5}
//     required
//   />
// </div>
//
// SI LE PROF DEMANDE UNE DESCRIPTION :
//
// Remplacer summary par description.
// Remplacer Résumé par Description.
//
// RÈGLE :
//
// Texte court --> input
// Texte long  --> textarea
//
// ==================================================
// 8. SI LE PROF DEMANDE UN NOMBRE ENTIER
// ==================================================
//
// Exemple : quantité, âge, nombre de places.
//
// <div>
//   <label htmlFor="quantity" className={labelStyle}>
//     Quantité
//   </label>
//   <input
//     id="quantity"
//     name="quantity"
//     type="number"
//     defaultValue={product?.quantity}
//     className={inputStyle}
//     step="1"
//     required
//   />
// </div>
//
// Si le nombre doit être supérieur ou égal à 1 :
//
// Ajouter min="1".
//
// Si le nombre peut être égal à 0 :
//
// Ajouter min="0".
//
// ==================================================
// 9. SI LE PROF DEMANDE UN PRIX DÉCIMAL
// ==================================================
//
// <div>
//   <label htmlFor="price" className={labelStyle}>
//     Prix
//   </label>
//   <input
//     id="price"
//     name="price"
//     type="number"
//     defaultValue={product?.price}
//     className={inputStyle}
//     step="0.01"
//     min="0"
//     required
//   />
// </div>
//
// step="0.01" permet de saisir des centimes.
//
// Exemple : 19,99 euros.
//
// Si le prix doit être strictement positif,
// utiliser min="0.01".
//
// ==================================================
// 10. SI LE PROF DEMANDE UNE DATE
// ==================================================
//
// Exemple : date de départ, date de naissance.
//
// <div>
//   <label htmlFor="departureDate" className={labelStyle}>
//     Date de départ
//   </label>
//   <input
//     id="departureDate"
//     name="departureDate"
//     type="date"
//     defaultValue={trip?.departureDate}
//     className={inputStyle}
//     required
//   />
// </div>
//
// type="date" affiche un calendrier.
//
// defaultValue doit être au format YYYY-MM-DD.
//
// ==================================================
// 11. SI LE PROF DEMANDE UNE VALEUR OUI / NON
// ==================================================
//
// Exemple : disponible, petit-déjeuner, actif.
//
// <div>
//   <label htmlFor="available">
//     Disponible
//   </label>
//   <input
//     id="available"
//     name="available"
//     type="checkbox"
//     defaultChecked={product?.available ?? false}
//   />
// </div>
//
// Case cochée   --> true
// Case décochée --> false
//
// Pour une case à cocher, utiliser defaultChecked
// et non defaultValue.
//
// Ne pas mettre required si la réponse NON est autorisée.
//
// ==================================================
// 12. SI LE PROF DEMANDE UNE LISTE DE CHOIX
// ==================================================
//
// Exemple : catégorie d'un produit.
//
// <div>
//   <label htmlFor="category" className={labelStyle}>
//     Catégorie
//   </label>
//   <select
//     id="category"
//     name="category"
//     defaultValue={product?.category ?? ""}
//     className={inputStyle}
//     required
//   >
//     <option value="">Choisir une catégorie</option>
//     <option value="electronics">Électronique</option>
//     <option value="clothing">Vêtements</option>
//   </select>
// </div>
//
// select --> Liste déroulante.
//
// option --> Un choix possible.
//
// value --> Valeur envoyée à actions.ts.
//
// Adapter les choix selon l'énoncé.
//
// ==================================================
// 13. SI LE PROF DEMANDE UNE RELATION ENTRE DEUX TABLES
// ==================================================
//
// Exemple : sélectionner l'auteur d'un livre.
//
// Dans schema.ts, j'ai une colonne authorId.
//
// Dans le formulaire, je crée une liste d'auteurs.
//
// <label htmlFor="authorId">Auteur</label>
// <select
//   id="authorId"
//   name="authorId"
//   defaultValue={book?.authorId ?? ""}
//   required
// >
//   <option value="">Choisir un auteur</option>
//
//   {authors.map((author) => (
//     <option key={author.id} value={author.id}>
//       {author.name}
//     </option>
//   ))}
// </select>
//
// L'utilisateur voit le nom de l'auteur.
//
// Mais actions.ts reçoit son identifiant authorId.
//
// Attention : je dois récupérer les auteurs depuis
// PostgreSQL dans la page et les transmettre à BookForm.
//
// Ajouter dans BookFormProps :
//
// authors: { id: number; name: string }[]
//
// Et dans les paramètres de BookForm :
//
// { action, book, authors }
//
// À faire uniquement si plusieurs tables sont demandées.
//
// ==================================================
// 14. COMMENT AJOUTER LES CONTRAINTES ?
// ==================================================
//
// Champ obligatoire :
//
// required
//
// Champ facultatif :
//
// Ne pas mettre required.
//
// Maximum 100 caractères :
//
// maxLength={100}
//
// Minimum 3 caractères :
//
// minLength={3}
//
// Nombre minimum de 1 :
//
// min="1"
//
// Nombre maximum de 100 :
//
// max="100"
//
// Nombre entier :
//
// step="1"
//
// Nombre décimal avec deux chiffres après la virgule :
//
// step="0.01"
//
// Ces contraintes HTML ne remplacent pas
// la validation côté serveur dans actions.ts.
//
// ==================================================
// 15. COMMENT PRÉREMPLIR LE FORMULAIRE ?
// ==================================================
//
// Pour un formulaire d'ajout :
//
// Les champs sont généralement vides,
// sauf si une valeur par défaut est prévue.
//
// Pour un formulaire de modification :
//
// Les champs affichent les anciennes valeurs.
//
// C'est pour cela qu'on utilise :
//
// defaultValue={book?.title}
// defaultValue={book?.author}
// defaultValue={book?.summary}
//
// Exemple :
//
// Si le titre du livre est "Le Petit Prince",
// le formulaire affiche automatiquement ce titre.
//
// Pour une case à cocher :
//
// defaultChecked={product?.available ?? false}
//
// Ne pas supprimer defaultValue ou defaultChecked.
//
// ==================================================
// 16. COMMENT MODIFIER LE BOUTON ?
// ==================================================
//
// Pour une bibliothèque :
//
// <Button>
//   {book ? "Enregistrer les modifications" : "Ajouter le livre"}
// </Button>
//
// Pour un magasin :
//
// <Button>
//   {product ? "Enregistrer les modifications" : "Ajouter le produit"}
// </Button>
//
// Pour une école :
//
// <Button>
//   {student ? "Enregistrer les modifications" : "Ajouter l'étudiant"}
// </Button>
//
// Si l'objet existe --> Modifier.
//
// Si l'objet n'existe pas --> Ajouter.
//
// Vérifier que Button génère un bouton de soumission
// de type submit pour valider le formulaire.
//
// ==================================================
// 17. CE QUE JE NE DOIS PAS CHANGER
// ==================================================
//
// Conserver :
//
// <form action={action}>
//
// action: (formData: FormData) => Promise<void>
//
// Les styles Tailwind existants.
//
// inputStyle
// labelStyle
//
// Le composant Button.
//
// Le principe du formulaire partagé entre
// la page d'ajout et la page de modification.
//
// Ne pas ajouter :
//
// "use client"
// onClick
// onChange
// useState
//
// ==================================================
// 18. VÉRIFICATION TRÈS IMPORTANTE
// ==================================================
//
// Les noms doivent correspondre dans trois fichiers.
//
// EXEMPLE POUR LE TITRE :
//
// db/schema.ts :
//
// title: text().notNull(),
//
// components/BookForm.tsx :
//
// name="title"
// defaultValue={book?.title}
//
// app/books/actions.ts :
//
// const title = String(formData.get("title") ?? "").trim()
//
// EXEMPLE POUR LA QUANTITÉ :
//
// db/schema.ts :
//
// quantity: integer().notNull(),
//
// components/ProductForm.tsx :
//
// name="quantity"
// defaultValue={product?.quantity}
//
// app/products/actions.ts :
//
// const quantity = Number(formData.get("quantity"))
//
// Faire cette vérification pour chaque champ.
//
// ==================================================
// RÉSUMÉ RAPIDE — QUOI FAIRE À L'EXAMEN ?
// ==================================================
//
// 1. Aller dans components.
//
// 2. Renommer TripForm.tsx selon le sujet.
//
// 3. Modifier l'import de la table.
//
// 4. Modifier les noms Book, book, BookForm...
//
// 5. Regarder les colonnes de schema.ts.
//
// 6. Supprimer les anciens champs inutiles.
//
// 7. Créer les nouveaux champs demandés.
//
// 8. Ajouter required et les contraintes nécessaires.
//
// 9. Adapter defaultValue pour chaque champ.
//
// 10. Adapter le texte du bouton.
//
// 11. Vérifier la correspondance avec actions.ts.
//
// 12. Enregistrer avec CTRL + S.
//
// ==================================================
// LES TYPES DE CHAMPS À CONNAÎTRE ABSOLUMENT
// ==================================================
//
// Texte court    --> input type="text"
//
// Texte long     --> textarea
//
// Nombre entier  --> input type="number" step="1"
//
// Prix décimal   --> input type="number" step="0.01"
//
// Date           --> input type="date"
//
// Oui / Non      --> input type="checkbox"
//
// Liste de choix --> select + option
//
// Champ requis   --> required
//
// Champ prérempli --> defaultValue
//
// Case précochée  --> defaultChecked
//
// ==================================================

// Le code devient:

//- Clic droit sur TripForm.tsx. - Clique sur Rename. - Écris BookForm.tsx. - Appuie sur Entrée. - Ouvre le fichier et fais Ctrl + A. Si le fichier n'existe pas, clic droit sur components → New File → BookForm.tsx

//import type { booksTable } from "@/db/schema"
//import Button from "@/components/Button"

//type Book = typeof booksTable.$inferSelect

//type BookFormProps = {
//  action: (formData: FormData) => Promise<void>
//  book?: Book
//}

//const inputStyle =
//  "mt-2 w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-4 text-gray-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100"

//const labelStyle = "block text-sm font-bold text-[#05203c]"

//export default function BookForm({ action, book }: BookFormProps) {
//  return (
//    <form
//      action={action}
//      className="space-y-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm md:p-10"
//    >
//      <div>
//        <h2 className="text-xl font-extrabold text-[#05203c]">
//          Informations générales
//        </h2>
//        <p className="mt-2 text-sm text-gray-500">
//          Renseignez les informations de votre livre.
//        </p>
//      </div>

//      <div className="grid gap-6 md:grid-cols-2">
//        <div>
//          <label htmlFor="title" className={labelStyle}>
//            Titre
//          </label>
//         <input
//            id="title"
//            name="title"
//            type="text"
//            defaultValue={book?.title}
//            placeholder="Ex : Le Petit Prince"
//            className={inputStyle}
//            required
//          />
//        </div>

//        <div>
//          <label htmlFor="author" className={labelStyle}>
//            Auteur
//          </label>
//         <input
//           id="author"
//            name="author"
//            type="text"
//            defaultValue={book?.author}
//            placeholder="Ex : Victor Hugo"
//            className={inputStyle}
//            required
//          />
//        </div>
//      </div>

//      <div>
//        <label htmlFor="summary" className={labelStyle}>
//          Résumé
//        </label>
//        <textarea
//          id="summary"
//          name="summary"
//          defaultValue={book?.summary}
//          placeholder="Rédigez le résumé du livre..."
//          rows={5}
//          className={inputStyle}
//          required
//        />
//      </div>

//      <div className="border-t pt-6">
//        <Button>
//         {book ? "Enregistrer les modifications" : "Ajouter le livre"}
//        </Button>
//      </div>
//    </form>
//  )
//}

// ==================================================
// ÉTAPE 4 — CRÉER LA PAGE D'AJOUT : new/page.tsx
// ==================================================
//
// À QUOI SERT CE FICHIER ?
//
// Il affiche la page permettant d'ajouter un élément.
//
// BookForm.tsx --> Contient les champs du formulaire.
// actions.ts   --> Enregistre les données.
// new/page.tsx --> Affiche le formulaire d'ajout.
//
// ==================================================
// 1. OÙ ALLER DANS VS CODE ?
// ==================================================
//
// Regarder la partie 4 : Pages à réaliser.
//
// Selon le sujet du professeur :
//
// Bibliothèque     --> app/books/new/page.tsx
// Magasin          --> app/products/new/page.tsx
// École            --> app/students/new/page.tsx
// Agence de voyage --> app/voyages/new/page.tsx
//
// Si le dossier new n'existe pas :
//
// Clic droit sur books > New Folder > new.
//
// Si le fichier page.tsx n'existe pas :
//
// Clic droit sur new > New File > page.tsx.
//
// ==================================================
// 2. EXEMPLE COMPLET POUR UNE BIBLIOTHÈQUE
// ==================================================
//
// import Link from "next/link"
// import BookForm from "@/components/BookForm"
// import { createBook } from "../actions"
//
// export default function NewBookPage() {
//   return (
//     <section className="mx-auto max-w-2xl px-6 py-10">
//
//       <Link href="/" className="text-sm font-semibold text-blue-600">
//         ← Retour à la bibliothèque
//       </Link>
//
//       <h1 className="mb-8 mt-6 text-3xl font-extrabold text-[#05203c]">
//         Ajouter un livre
//       </h1>
//
//       <BookForm action={createBook} />
//
//     </section>
//   )
// }
//
// ==================================================
// 3. MODIFIER LES IMPORTS SELON LE SUJET
// ==================================================
//
// SI LE PROF DEMANDE UNE BIBLIOTHÈQUE :
//
// import BookForm from "@/components/BookForm"
// import { createBook } from "../actions"
//
// SI LE PROF DEMANDE UN MAGASIN :
//
// import ProductForm from "@/components/ProductForm"
// import { createProduct } from "../actions"
//
// SI LE PROF DEMANDE UNE ÉCOLE :
//
// import StudentForm from "@/components/StudentForm"
// import { createStudent } from "../actions"
//
// COMMENT SAVOIR QUOI IMPORTER ?
//
// Regarder dans components le nom du formulaire.
//
// Regarder dans actions.ts le nom de la fonction
// qui permet d'ajouter un élément.
//
// Toujours conserver :
//
// import Link from "next/link"
//
// ../actions signifie que je remonte d'un dossier
// pour accéder au fichier actions.ts.
//
// ==================================================
// 4. RENOMMER LA FONCTION PRINCIPALE
// ==================================================
//
// Bibliothèque :
//
// export default function NewBookPage()
//
// Magasin :
//
// export default function NewProductPage()
//
// École :
//
// export default function NewStudentPage()
//
// Agence de voyage :
//
// export default function NewTripPage()
//
// Le nom de la fonction doit correspondre au sujet.
//
// ==================================================
// 5. MODIFIER LE LIEN DE RETOUR
// ==================================================
//
// Regarder la partie 4 de l'énoncé.
//
// Je dois savoir où se trouve la liste des éléments.
//
// SI LA LISTE EST SUR LA PAGE D'ACCUEIL :
//
// <Link href="/">Retour à la liste</Link>
//
// SI LA LISTE EST SUR /books :
//
// <Link href="/books">Retour aux livres</Link>
//
// SI LA LISTE EST SUR /products :
//
// <Link href="/products">Retour aux produits</Link>
//
// SI LA LISTE EST SUR /students :
//
// <Link href="/students">Retour aux étudiants</Link>
//
// href = adresse de la page vers laquelle je retourne.
//
// ==================================================
// 6. MODIFIER LE TITRE DE LA PAGE
// ==================================================
//
// SI BIBLIOTHÈQUE :
//
// <h1>Ajouter un livre</h1>
//
// SI MAGASIN :
//
// <h1>Ajouter un produit</h1>
//
// SI ÉCOLE :
//
// <h1>Ajouter un étudiant</h1>
//
// SI AGENCE DE VOYAGE :
//
// <h1>Ajouter un voyage</h1>
//
// Conserver les classes Tailwind existantes.
//
// Toujours avoir un seul h1 par page.
//
// ==================================================
// 7. AFFICHER LE BON FORMULAIRE
// ==================================================
//
// SI BIBLIOTHÈQUE :
//
// <BookForm action={createBook} />
//
// SI MAGASIN :
//
// <ProductForm action={createProduct} />
//
// SI ÉCOLE :
//
// <StudentForm action={createStudent} />
//
// SI AGENCE DE VOYAGE :
//
// <TripForm action={createTrip} />
//
// COMMENT COMPRENDRE CETTE LIGNE ?
//
// <BookForm action={createBook} />
//
// BookForm   --> Le formulaire dans components.
// createBook --> La fonction dans actions.ts.
//
// Lorsque l'utilisateur clique sur Ajouter,
// createBook est exécutée.
//
// ATTENTION :
//
// Ne pas transmettre book={book} ici.
//
// Pourquoi ?
//
// Parce qu'on ajoute un nouveau livre.
// Il n'existe donc pas encore dans la base de données.
//
// Le formulaire doit être vide ou contenir
// uniquement les valeurs par défaut demandées.
//
// ==================================================
// 8. SI LE PROF DEMANDE PLUSIEURS TABLES
// ==================================================
//
// Exemple : ajouter un livre en sélectionnant
// un auteur déjà enregistré dans PostgreSQL.
//
// Dans ce cas, je dois récupérer les auteurs.
//
// Ajouter les imports :
//
// import { db } from "@/db"
// import { authorsTable } from "@/db/schema"
//
// Ajouter async devant la fonction :
//
// export default async function NewBookPage() {
//
// Récupérer les auteurs avant le return :
//
// const authors = await db.select().from(authorsTable)
//
// Puis transmettre les auteurs au formulaire :
//
// <BookForm action={createBook} authors={authors} />
//
// Attention : BookForm.tsx doit aussi accepter
// la propriété authors.
//
// À faire uniquement si le sujet demande
// une relation de ce type entre plusieurs tables.
//
// ==================================================
// 9. SI LE PROF NE DEMANDE PAS D'AUTHENTIFICATION
// ==================================================
//
// Dans MonVoyage, nous avions :
//
// await requireUser()
//
// Si aucune authentification n'est demandée :
//
// Supprimer await requireUser().
//
// Supprimer également l'import de requireUser.
//
// Si aucun await ne reste dans la fonction,
// je peux supprimer async.
//
// Si une authentification est demandée,
// conserver ou adapter le contrôle d'accès.
//
// ==================================================
// 10. SI LE PROF DEMANDE UNE REDIRECTION
// ==================================================
//
// Exemple : après avoir ajouté un livre,
// revenir automatiquement à la liste.
//
// Je ne modifie pas la redirection dans new/page.tsx.
//
// Je vais dans actions.ts.
//
// Je cherche la fonction createBook.
//
// Si retour à l'accueil :
//
// redirect("/")
//
// Si retour à la liste des produits :
//
// redirect("/products")
//
// Si retour vers le livre nouvellement créé :
//
// Récupérer son id avec returning() dans createBook,
// puis utiliser redirect(`/books/${book.id}`).
//
// ==================================================
// 11. CE QUE JE NE DOIS PAS FAIRE
// ==================================================
//
// Ne pas recréer les champs du formulaire ici.
//
// Ils existent déjà dans BookForm.tsx.
//
// Ne pas écrire db.insert() ici.
//
// Cette opération existe déjà dans actions.ts.
//
// Ne pas ajouter "use client".
//
// Ne pas ajouter onClick ou useState.
//
// Ne pas créer un deuxième formulaire.
//
// ==================================================
// RÉSUMÉ RAPIDE — QUOI FAIRE À L'EXAMEN ?
// ==================================================
//
// 1. Aller dans app/books/new/page.tsx.
//
// 2. Adapter l'import du formulaire.
//
// 3. Adapter l'import de la fonction create.
//
// 4. Renommer NewBookPage selon le sujet.
//
// 5. Modifier le lien de retour.
//
// 6. Modifier le titre h1.
//
// 7. Modifier cette ligne :
//
//    <BookForm action={createBook} />
//
// 8. Adapter l'authentification si nécessaire.
//
// 9. Enregistrer avec CTRL + S.
//
// ==================================================
// EXEMPLE : SI LE PROF DEMANDE UN MAGASIN
// ==================================================
//
// BookForm     --> ProductForm
// createBook   --> createProduct
// NewBookPage  --> NewProductPage
// Ajouter un livre --> Ajouter un produit
// Retour à la bibliothèque --> Retour au magasin
//
// C'est principalement cela que je dois modifier.
//
// ==================================================

//Le code devient:

//import Link from "next/link"
//import BookForm from "@/components/BookForm"
//import { createBook } from "../actions"

//export default function NewBookPage() {
//  return (
//    <section className="mx-auto max-w-2xl px-6 py-10">
//      <Link href="/" className="text-sm font-semibold text-blue-600">
//        ← Retour à la bibliothèque
//      </Link>

//      <h1 className="mb-8 mt-6 text-3xl font-extrabold text-[#05203c]">
//        Ajouter un livre
//      </h1>

//      <BookForm action={createBook} />
//    </section>
//  )
//}

// ==================================================
// ÉTAPE 5 — PAGE DE MODIFICATION : [id]/edit/page.tsx
// ==================================================
//
// À QUOI SERT CE FICHIER ?
//
// 1. Récupérer l'identifiant de l'élément à modifier.
// 2. Récupérer ses anciennes données dans PostgreSQL.
// 3. Afficher le formulaire prérempli.
// 4. Appeler la fonction update dans actions.ts.
//
// ==================================================
// 1. OÙ ALLER DANS VS CODE ?
// ==================================================
//
// Regarder la partie 4 : Pages à réaliser.
//
// Selon le sujet du professeur :
//
// Bibliothèque --> app/books/[id]/edit/page.tsx
// Magasin      --> app/products/[id]/edit/page.tsx
// École        --> app/students/[id]/edit/page.tsx
// Voyage       --> app/voyages/[id]/edit/page.tsx
//
// Si les dossiers n'existent pas :
//
// Clic droit sur books > New Folder > [id].
// Clic droit sur [id] > New Folder > edit.
// Clic droit sur edit > New File > page.tsx.
//
// ==================================================
// 2. EXEMPLE COMPLET POUR UNE BIBLIOTHÈQUE
// ==================================================
//
// import Link from "next/link"
// import { notFound } from "next/navigation"
// import { db } from "@/db"
// import { booksTable } from "@/db/schema"
// import { eq } from "drizzle-orm"
// import BookForm from "@/components/BookForm"
// import { updateBook } from "../../actions"
//
// export const dynamic = "force-dynamic"
//
// export default async function EditBookPage({
//   params,
// }: {
//   params: Promise<{ id: string }>
// }) {
//
//   const { id } = await params
//   const bookId = Number(id)
//
//   if (
//     !Number.isInteger(bookId) ||
//     bookId < 1 ||
//     bookId > 2147483647
//   ) {
//     notFound()
//   }
//
//   const [book] = await db
//     .select()
//     .from(booksTable)
//     .where(eq(booksTable.id, bookId))
//     .limit(1)
//
//   if (!book) {
//     notFound()
//   }
//
//   const updateAction = updateBook.bind(null, book.id)
//
//   return (
//     <section className="mx-auto max-w-2xl px-6 py-10">
//
//       <Link
//         href={`/books/${book.id}`}
//         className="text-sm font-semibold text-blue-600"
//       >
//         ← Retour au livre
//       </Link>
//
//       <h1 className="mb-8 mt-6 text-3xl font-extrabold text-[#05203c]">
//         Modifier le livre
//       </h1>
//
//       <BookForm action={updateAction} book={book} />
//
//     </section>
//   )
// }
//
// ==================================================
// 3. MODIFIER LES IMPORTS SELON LE SUJET
// ==================================================
//
// SI LE PROF DEMANDE UNE BIBLIOTHÈQUE :
//
// import { booksTable } from "@/db/schema"
// import BookForm from "@/components/BookForm"
// import { updateBook } from "../../actions"
//
// SI LE PROF DEMANDE UN MAGASIN :
//
// import { productsTable } from "@/db/schema"
// import ProductForm from "@/components/ProductForm"
// import { updateProduct } from "../../actions"
//
// SI LE PROF DEMANDE UNE ÉCOLE :
//
// import { studentsTable } from "@/db/schema"
// import StudentForm from "@/components/StudentForm"
// import { updateStudent } from "../../actions"
//
// Les autres imports restent identiques.
//
// ../../actions signifie que je remonte de deux
// dossiers pour retrouver actions.ts.
//
// ==================================================
// 4. RENOMMER LA FONCTION PRINCIPALE
// ==================================================
//
// Bibliothèque :
//
// export default async function EditBookPage(...)
//
//
// Magasin :
//
// export default async function EditProductPage(...)
//
//
// École :
//
// export default async function EditStudentPage(...)
//
//
// Conserver async car on utilise await
// pour récupérer les données dans PostgreSQL.
//
// ==================================================
// 5. COMMENT SAVOIR QUEL ÉLÉMENT MODIFIER ?
// ==================================================
//
// Exemple : l'utilisateur ouvre /books/5/edit.
//
// Cela signifie qu'il souhaite modifier le livre 5.
//
// Ces lignes permettent de récupérer le numéro 5 :
//
// const { id } = await params
// const bookId = Number(id)
//
// id     --> "5" sous forme de texte.
// bookId --> 5 sous forme de nombre.
//
// SI LE PROF DEMANDE UN MAGASIN :
//
// const { id } = await params
// const productId = Number(id)
//
// SI LE PROF DEMANDE UNE ÉCOLE :
//
// const { id } = await params
// const studentId = Number(id)
//
// Je change uniquement le nom de la variable.
//
// ==================================================
// 6. VÉRIFIER QUE L'IDENTIFIANT EST VALIDE
// ==================================================
//
// Pour un identifiant entier de type serial :
//
// if (
//   !Number.isInteger(bookId) ||
//   bookId < 1 ||
//   bookId > 2147483647
// ) {
//   notFound()
// }
//
// Cette vérification empêche les identifiants invalides.
//
// Exemple :
//
// /books/5/edit   --> Identifiant valide.
// /books/-2/edit  --> Identifiant invalide.
// /books/abc/edit --> Identifiant invalide.
// /books/2.5/edit --> Identifiant invalide.
//
// Si le sujet change, remplacer simplement bookId
// par productId, studentId, etc.
//
// ==================================================
// 7. RÉCUPÉRER LES ANCIENNES DONNÉES
// ==================================================
//
// Si le professeur demande un formulaire prérempli,
// je dois récupérer l'élément dans PostgreSQL.
//
// SI BIBLIOTHÈQUE :
//
// const [book] = await db
//   .select()
//   .from(booksTable)
//   .where(eq(booksTable.id, bookId))
//   .limit(1)
//
// SI MAGASIN :
//
// const [product] = await db
//   .select()
//   .from(productsTable)
//   .where(eq(productsTable.id, productId))
//   .limit(1)
//
// SI ÉCOLE :
//
// const [student] = await db
//   .select()
//   .from(studentsTable)
//   .where(eq(studentsTable.id, studentId))
//   .limit(1)
//
// COMMENT COMPRENDRE CE CODE ?
//
// select() --> Récupérer les données.
//
// from() --> Dans quelle table ?
//
// where() --> Quel élément récupérer ?
//
// eq() --> Vérifier l'égalité entre deux valeurs.
//
// limit(1) --> Récupérer maximum un résultat.
//
// const [book] --> Récupérer le premier résultat.
//
// Exemple :
//
// Si bookId = 5, je récupère uniquement
// les informations du livre numéro 5.
//
// ==================================================
// 8. SI L'ÉLÉMENT N'EXISTE PAS
// ==================================================
//
// SI BIBLIOTHÈQUE :
//
// if (!book) {
//   notFound()
// }
//
// SI MAGASIN :
//
// if (!product) {
//   notFound()
// }
//
// SI ÉCOLE :
//
// if (!student) {
//   notFound()
// }
//
// Exemple :
//
// L'utilisateur demande le livre 999,
// mais ce livre n'existe pas dans PostgreSQL.
//
// Next.js affiche une page 404.
//
// ==================================================
// 9. RELIER LE FORMULAIRE À LA FONCTION UPDATE
// ==================================================
//
// Dans actions.ts, nous avons créé :
//
// updateBook(id: number, formData: FormData)
//
// Cette fonction a besoin de deux informations :
//
// id       --> Quel livre modifier ?
// formData --> Quelles nouvelles données enregistrer ?
//
// Je dois donc transmettre l'identifiant.
//
// SI BIBLIOTHÈQUE :
//
// const updateAction = updateBook.bind(null, book.id)
//
// SI MAGASIN :
//
// const updateAction = updateProduct.bind(null, product.id)
//
// SI ÉCOLE :
//
// const updateAction = updateStudent.bind(null, student.id)
//
// COMMENT COMPRENDRE bind() ?
//
// Si book.id = 5 :
//
// updateBook.bind(null, book.id)
//
// prépare la fonction updateBook avec l'identifiant 5.
//
// Lorsque l'utilisateur valide le formulaire,
// les données saisies sont transmises à updateBook.
//
// Résultat : updateBook(5, formData).
//
// ==================================================
// 10. AFFICHER LE FORMULAIRE PRÉREMPLI
// ==================================================
//
// SI BIBLIOTHÈQUE :
//
// <BookForm action={updateAction} book={book} />
//
// SI MAGASIN :
//
// <ProductForm action={updateAction} product={product} />
//
// SI ÉCOLE :
//
// <StudentForm action={updateAction} student={student} />
//
// EXPLICATION :
//
// action={updateAction}
//
// --> Exécute la fonction de modification.
//
// book={book}
//
// --> Transmet les anciennes données au formulaire.
//
// Dans BookForm.tsx, nous avions :
//
// defaultValue={book?.title}
// defaultValue={book?.author}
// defaultValue={book?.summary}
//
// C'est grâce à cela que les champs sont préremplis.
//
// Ne pas recréer les champs dans cette page.
//
// ==================================================
// 11. DIFFÉRENCE ENTRE AJOUT ET MODIFICATION
// ==================================================
//
// PAGE D'AJOUT : new/page.tsx
//
// <BookForm action={createBook} />
//
// Le formulaire ne reçoit aucun livre existant.
//
// Les champs sont vides ou utilisent
// les valeurs par défaut demandées.
//
// --------------------------------------------------
//
// PAGE DE MODIFICATION : [id]/edit/page.tsx
//
// <BookForm action={updateAction} book={book} />
//
// Le formulaire reçoit un livre existant.
//
// Les champs contiennent les anciennes valeurs.
//
// On utilise donc le même composant BookForm
// pour les deux pages.
//
// ==================================================
// 12. MODIFIER LE LIEN DE RETOUR
// ==================================================
//
// Regarder la partie 4 de l'énoncé.
//
// SI RETOUR VERS LA FICHE DU LIVRE :
//
// <Link href={`/books/${book.id}`}>
//   Retour au livre
// </Link>
//
// SI RETOUR VERS LA FICHE DU PRODUIT :
//
// <Link href={`/products/${product.id}`}>
//   Retour au produit
// </Link>
//
// SI RETOUR VERS LA FICHE DE L'ÉTUDIANT :
//
// <Link href={`/students/${student.id}`}>
//   Retour à l'étudiant
// </Link>
//
// SI RETOUR VERS LA PAGE D'ACCUEIL :
//
// <Link href="/">Retour à la liste</Link>
//
// Adapter uniquement le chemin et le texte.
//
// ==================================================
// 13. MODIFIER LE TITRE DE LA PAGE
// ==================================================
//
// Bibliothèque :
//
// <h1>Modifier le livre</h1>
//
// Magasin :
//
// <h1>Modifier le produit</h1>
//
// École :
//
// <h1>Modifier l'étudiant</h1>
//
// Voyage :
//
// <h1>Modifier le voyage</h1>
//
// Conserver les classes Tailwind existantes.
//
// Toujours avoir un seul h1 par page.
//
// ==================================================
// 14. SI LE PROF DEMANDE PLUSIEURS TABLES
// ==================================================
//
// Exemple : modifier un livre et pouvoir
// sélectionner un autre auteur.
//
// Je dois également récupérer la liste des auteurs.
//
// Ajouter l'import :
//
// import { authorsTable } from "@/db/schema"
//
// Avant le return, ajouter :
//
// const authors = await db.select().from(authorsTable)
//
// Puis transmettre les auteurs au formulaire :
//
// <BookForm
//   action={updateAction}
//   book={book}
//   authors={authors}
// />
//
// Attention : BookForm.tsx doit accepter authors.
//
// Dans le select du formulaire :
//
// defaultValue={book?.authorId ?? ""}
//
// Cela permet de sélectionner automatiquement
// l'auteur actuel du livre.
//
// À faire uniquement si cette relation est demandée.
//
// ==================================================
// 15. SI AUCUNE AUTHENTIFICATION N'EST DEMANDÉE
// ==================================================
//
// Supprimer :
//
// await requireUser()
//
// Supprimer également l'import de requireUser.
//
// ATTENTION :
//
// Ne pas supprimer async devant EditBookPage.
//
// Pourquoi ?
//
// Parce qu'on utilise encore :
//
// await params
// await db.select()
//
// Si une authentification est demandée,
// conserver ou adapter les contrôles d'accès.
//
// ==================================================
// 16. SI LE PROF DEMANDE UNE REDIRECTION
// ==================================================
//
// Après la modification, l'utilisateur doit
// revenir vers une autre page.
//
// Je ne modifie pas cette redirection ici.
//
// Je vais dans actions.ts > updateBook.
//
// SI RETOUR À L'ACCUEIL :
//
// redirect("/")
//
// SI RETOUR À LA FICHE DU LIVRE :
//
// redirect(`/books/${id}`)
//
// SI RETOUR À LA LISTE DES PRODUITS :
//
// redirect("/products")
//
// Toujours adapter revalidatePath avant redirect.
//
// ==================================================
// 17. CE QUE JE NE DOIS PAS CHANGER
// ==================================================
//
// Conserver le principe de :
//
// params: Promise<{ id: string }>
//
// const { id } = await params
//
// db.select()
//
// .where(eq(...))
//
// .limit(1)
//
// notFound()
//
// .bind(null, ...)
//
// <form action={action}> dans BookForm.tsx.
//
// Ne pas écrire db.update() dans cette page.
//
// Cette opération existe déjà dans actions.ts.
//
// Ne pas ajouter "use client", onClick ou useState.
//
// ==================================================
// RÉSUMÉ RAPIDE — QUOI FAIRE À L'EXAMEN ?
// ==================================================
//
// 1. Ouvrir app/books/[id]/edit/page.tsx.
//
// 2. Adapter les imports.
//
// 3. Renommer la fonction EditBookPage.
//
// 4. Adapter la variable bookId.
//
// 5. Conserver la vérification de l'identifiant.
//
// 6. Adapter db.select() à la nouvelle table.
//
// 7. Vérifier que l'élément existe.
//
// 8. Adapter updateBook.bind(null, book.id).
//
// 9. Adapter le lien de retour.
//
// 10. Adapter le titre h1.
//
// 11. Adapter le formulaire :
//
//     <BookForm action={updateAction} book={book} />
//
// 12. Adapter l'authentification si nécessaire.
//
// 13. Enregistrer avec CTRL + S.
//
// ==================================================
// EXEMPLE : SI LE PROF DEMANDE UN MAGASIN
// ==================================================
//
// booksTable   --> productsTable
// BookForm     --> ProductForm
// updateBook   --> updateProduct
// EditBookPage --> EditProductPage
// bookId       --> productId
// book         --> product
// /books/      --> /products/
//
// Le reste de la structure reste identique
// si le sujet utilise un identifiant entier
// et un formulaire partagé.
//
// ==================================================

//Le code devient:

//import Link from "next/link"
//import { notFound } from "next/navigation"
//import { db } from "@/db"
//import { booksTable } from "@/db/schema"
//import { eq } from "drizzle-orm"
//import BookForm from "@/components/BookForm"
//import { updateBook } from "../../actions"

//export const dynamic = "force-dynamic"

//export default async function EditBookPage({
//  params,
//}: {
//  params: Promise<{ id: string }>
//}) {
//  const { id } = await params
//  const bookId = Number(id)

//  if (
//    !Number.isInteger(bookId) ||
//    bookId < 1 ||
//    bookId > 2147483647
//  ) {
//    notFound()
//  }

//  const [book] = await db
//    .select()
//    .from(booksTable)
//    .where(eq(booksTable.id, bookId))
//    .limit(1)

//  if (!book) {
//    notFound()
//  }

//  const updateAction = updateBook.bind(null, book.id)

//  return (
//    <section className="mx-auto max-w-2xl px-6 py-10">
//      <Link
//        href={`/books/${book.id}`}
//        className="text-sm font-semibold text-blue-600"
//      >
//        ← Retour au livre
//      </Link>

//      <h1 className="mb-8 mt-6 text-3xl font-extrabold text-[#05203c]">
//        Modifier le livre
//      </h1>

//      <BookForm action={updateAction} book={book} />
//    </section>
//  )
//}

// ==================================================
// ÉTAPE 6 — PAGE DE DÉTAIL : [id]/page.tsx
// ==================================================
//
// À QUOI SERT CE FICHIER ?
//
// 1. Récupérer un élément dans PostgreSQL.
// 2. Afficher toutes ses informations.
// 3. Permettre de le modifier.
// 4. Permettre de le supprimer.
//
// ==================================================
// 1. OÙ ALLER DANS VS CODE ?
// ==================================================
//
// Regarder la partie 4 : Pages à réaliser.
//
// Selon le sujet du professeur :
//
// Bibliothèque --> app/books/[id]/page.tsx
// Magasin      --> app/products/[id]/page.tsx
// École        --> app/students/[id]/page.tsx
// Voyage       --> app/voyages/[id]/page.tsx
//
// Si le dossier [id] n'existe pas :
//
// Clic droit sur books > New Folder > [id].
//
// Dans [id] :
//
// Clic droit > New File > page.tsx.
//
// ATTENTION :
//
// [id]/page.tsx      --> Afficher les informations.
// [id]/edit/page.tsx --> Modifier les informations.
//
// ==================================================
// 2. EXEMPLE COMPLET POUR UNE BIBLIOTHÈQUE
// ==================================================
//
// import Link from "next/link"
// import { notFound } from "next/navigation"
// import { db } from "@/db"
// import { booksTable } from "@/db/schema"
// import { eq } from "drizzle-orm"
// import { deleteBook } from "../actions"
// import Button from "@/components/Button"
//
// export const dynamic = "force-dynamic"
//
// export default async function BookDetailPage({
//   params,
// }: {
//   params: Promise<{ id: string }>
// }) {
//
//   const { id } = await params
//   const bookId = Number(id)
//
//   if (
//     !Number.isInteger(bookId) ||
//     bookId < 1 ||
//     bookId > 2147483647
//   ) {
//     notFound()
//   }
//
//   const [book] = await db
//     .select()
//     .from(booksTable)
//     .where(eq(booksTable.id, bookId))
//     .limit(1)
//
//   if (!book) {
//     notFound()
//   }
//
//   const deleteAction = deleteBook.bind(null, book.id)
//
//   return (
//     <section className="mx-auto max-w-4xl px-6 py-10">
//
//       <Link href="/" className="text-sm font-semibold text-blue-600">
//         ← Retour à la bibliothèque
//       </Link>
//
//       <article className="mt-6 rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
//
//         <h1 className="text-3xl font-extrabold text-[#05203c]">
//           {book.title}
//         </h1>
//
//         <p className="mt-3 text-lg text-gray-700">
//           Auteur : {book.author}
//         </p>
//
//         <p className="mt-2 text-sm text-gray-500">
//           Ajouté le {book.createdAt.toLocaleDateString("fr-BE")}
//         </p>
//
//         <div className="mt-8 border-t pt-6">
//           <h2 className="text-xl font-bold text-[#05203c]">
//             Résumé
//           </h2>
//
//           <p className="mt-4 whitespace-pre-wrap text-gray-700">
//             {book.summary}
//           </p>
//         </div>
//
//         <div className="mt-8 flex flex-wrap gap-4 border-t pt-6">
//
//           <Link
//             href={`/books/${book.id}/edit`}
//             className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
//           >
//             Modifier
//           </Link>
//
//           <form action={deleteAction}>
//             <Button variant="danger">Supprimer</Button>
//           </form>
//
//         </div>
//
//       </article>
//     </section>
//   )
// }
//
// ==================================================
// 3. MODIFIER LES IMPORTS SELON LE SUJET
// ==================================================
//
// SI LE PROF DEMANDE UNE BIBLIOTHÈQUE :
//
// import { booksTable } from "@/db/schema"
// import { deleteBook } from "../actions"
//
// SI LE PROF DEMANDE UN MAGASIN :
//
// import { productsTable } from "@/db/schema"
// import { deleteProduct } from "../actions"
//
// SI LE PROF DEMANDE UNE ÉCOLE :
//
// import { studentsTable } from "@/db/schema"
// import { deleteStudent } from "../actions"
//
// Les autres imports restent généralement identiques.
//
// ../actions signifie que je remonte d'un dossier
// pour accéder à actions.ts.
//
// ==================================================
// 4. RENOMMER LES VARIABLES ET LES FONCTIONS
// ==================================================
//
// Pour passer de MonVoyage à Ma Bibliothèque :
//
// tripsTable     --> booksTable
// TripDetailPage --> BookDetailPage
// tripId         --> bookId
// trip           --> book
// deleteTrip     --> deleteBook
// /voyages/      --> /books/
//
// Pour passer de MonVoyage à un magasin :
//
// tripsTable     --> productsTable
// TripDetailPage --> ProductDetailPage
// tripId         --> productId
// trip           --> product
// deleteTrip     --> deleteProduct
// /voyages/      --> /products/
//
// ==================================================
// 5. RÉCUPÉRER L'ÉLÉMENT À AFFICHER
// ==================================================
//
// Même principe que dans la page de modification.
//
// Exemple : l'utilisateur ouvre /books/5.
//
// Je récupère son identifiant :
//
// const { id } = await params
// const bookId = Number(id)
//
// Je vérifie que l'identifiant est valide :
//
// if (
//   !Number.isInteger(bookId) ||
//   bookId < 1 ||
//   bookId > 2147483647
// ) {
//   notFound()
// }
//
// Ensuite, je récupère les informations dans PostgreSQL.
//
// SI BIBLIOTHÈQUE :
//
// const [book] = await db
//   .select()
//   .from(booksTable)
//   .where(eq(booksTable.id, bookId))
//   .limit(1)
//
// SI MAGASIN :
//
// const [product] = await db
//   .select()
//   .from(productsTable)
//   .where(eq(productsTable.id, productId))
//   .limit(1)
//
// EXPLICATION :
//
// select() --> Récupérer les données.
// from()   --> Dans quelle table ?
// where()  --> Quel élément récupérer ?
// limit(1) --> Maximum un résultat.
//
// Si bookId = 5, je récupère uniquement le livre 5.
//
// ==================================================
// 6. SI L'ÉLÉMENT N'EXISTE PAS
// ==================================================
//
// Pour un livre :
//
// if (!book) {
//   notFound()
// }
//
// Pour un produit :
//
// if (!product) {
//   notFound()
// }
//
// Cela permet d'afficher une page 404
// si l'élément demandé n'existe pas.
//
// ==================================================
// 7. COMMENT SAVOIR QUELLES INFORMATIONS AFFICHER ?
// ==================================================
//
// Regarder la partie 4 : Pages à réaliser.
//
// Ensuite, regarder les noms des colonnes
// dans db/schema.ts.
//
// Exemple pour une bibliothèque :
//
// title
// author
// summary
// createdAt
//
// Je dois donc afficher :
//
// <h1>{book.title}</h1>
// <p>Auteur : {book.author}</p>
// <p>{book.summary}</p>
// <p>{book.createdAt.toLocaleDateString("fr-BE")}</p>
//
// Supprimer les anciennes informations de MonVoyage
// qui ne correspondent plus au nouveau sujet.
//
// ==================================================
// 8. QUEL CODE UTILISER POUR AFFICHER LES DONNÉES ?
// ==================================================
//
// SI LE PROF DEMANDE UN TITRE OU UN NOM :
//
// <h1>{book.title}</h1>
//
// <h1>{product.name}</h1>
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UN TEXTE COURT :
//
// <p>Auteur : {book.author}</p>
//
// <p>Destination : {trip.destination}</p>
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UN TEXTE LONG :
//
// <p className="whitespace-pre-wrap">
//   {book.summary}
// </p>
//
// whitespace-pre-wrap permet de conserver
// les retours à la ligne du texte.
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UN NOMBRE ENTIER :
//
// <p>Quantité : {product.quantity}</p>
//
// <p>Nombre de chambres : {trip.rooms}</p>
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UN PRIX :
//
// <p>{Number(product.price).toFixed(2)} €</p>
//
// toFixed(2) affiche deux chiffres après la virgule.
//
// Exemple : 25.00 €
//
// Pour un affichage français :
//
// <p>
//   {Number(product.price).toLocaleString("fr-BE", {
//     style: "currency",
//     currency: "EUR",
//   })}
// </p>
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UNE DATE DE CRÉATION :
//
// <p>{book.createdAt.toLocaleDateString("fr-BE")}</p>
//
// Exemple : 18/12/2026.
//
// Cette méthode convient à une colonne timestamp()
// retournée sous forme d'objet Date.
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UNE DATE SANS HEURE :
//
// <p>{trip.departureDate}</p>
//
// Exemple : 2026-12-18.
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UNE VALEUR OUI / NON :
//
// <p>{product.available ? "Oui" : "Non"}</p>
//
// Ou :
//
// <p>{product.available ? "Disponible" : "Indisponible"}</p>
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UN CHAMP FACULTATIF :
//
// <p>{product.description ?? "Non renseigné"}</p>
//
// ==================================================
// 9. SI LE PROF DEMANDE DE MODIFIER UN ÉLÉMENT
// ==================================================
//
// Je dois créer un lien vers la page edit.
//
// SI BIBLIOTHÈQUE :
//
// <Link href={`/books/${book.id}/edit`}>
//   Modifier
// </Link>
//
// SI MAGASIN :
//
// <Link href={`/products/${product.id}/edit`}>
//   Modifier
// </Link>
//
// SI ÉCOLE :
//
// <Link href={`/students/${student.id}/edit`}>
//   Modifier
// </Link>
//
// Exemple :
//
// Si book.id = 5,
// le lien ouvre /books/5/edit.
//
// ATTENTION :
//
// Le lien Modifier ne modifie pas directement
// les données dans PostgreSQL.
//
// Il ouvre simplement la page de modification.
//
// Si aucune modification n'est demandée,
// ne pas ajouter ce lien.
//
// ==================================================
// 10. SI LE PROF DEMANDE DE SUPPRIMER UN ÉLÉMENT
// ==================================================
//
// Je dois faire exactement trois choses.
//
// ÉTAPE A : IMPORTER LA FONCTION DE SUPPRESSION.
//
// import { deleteBook } from "../actions"
//
// ÉTAPE B : INDIQUER QUEL LIVRE SUPPRIMER.
//
// const deleteAction = deleteBook.bind(null, book.id)
//
// ÉTAPE C : AFFICHER LE BOUTON DE SUPPRESSION.
//
// <form action={deleteAction}>
//   <Button variant="danger">Supprimer</Button>
// </form>
//
// COMMENT COMPRENDRE CE CODE ?
//
// Si book.id = 5, lorsque l'utilisateur clique
// sur Supprimer, on exécute deleteBook(5).
//
// La fonction deleteBook se trouve dans actions.ts.
//
// C'est elle qui supprime le livre dans PostgreSQL.
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UN MAGASIN :
//
// import { deleteProduct } from "../actions"
//
// const deleteAction = deleteProduct.bind(null, product.id)
//
// <form action={deleteAction}>
//   <Button variant="danger">Supprimer</Button>
// </form>
//
// Le formulaire reste identique.
//
// Je change uniquement la fonction et l'identifiant.
//
// --------------------------------------------------
//
// SI AUCUNE SUPPRESSION N'EST DEMANDÉE :
//
// Supprimer l'import de deleteBook.
//
// Supprimer const deleteAction.
//
// Supprimer le formulaire de suppression.
//
// Supprimer l'import de Button s'il n'est plus utilisé.
//
// ==================================================
// 11. MODIFIER LE LIEN DE RETOUR
// ==================================================
//
// Regarder où se trouve la liste des éléments.
//
// SI LA LISTE EST SUR L'ACCUEIL :
//
// <Link href="/">Retour à la liste</Link>
//
// SI LA LISTE EST SUR /books :
//
// <Link href="/books">Retour aux livres</Link>
//
// SI LA LISTE EST SUR /products :
//
// <Link href="/products">Retour aux produits</Link>
//
// SI LA LISTE EST SUR /students :
//
// <Link href="/students">Retour aux étudiants</Link>
//
// Adapter le chemin et le texte selon le sujet.
//
// ==================================================
// 12. SI LE PROF DEMANDE PLUSIEURS TABLES
// ==================================================
//
// Exemple : un livre est associé à un auteur
// enregistré dans une autre table.
//
// Dans schema.ts, le livre contient authorId.
//
// Mais le professeur demande d'afficher
// le nom de l'auteur et non son identifiant.
//
// Ajouter l'import :
//
// import { authorsTable } from "@/db/schema"
//
// Après avoir récupéré le livre et vérifié
// qu'il existe, récupérer son auteur :
//
// const [author] = await db
//   .select()
//   .from(authorsTable)
//   .where(eq(authorsTable.id, book.authorId))
//   .limit(1)
//
// Ensuite, afficher :
//
// <p>Auteur : {author?.name ?? "Auteur inconnu"}</p>
//
// À faire uniquement si le sujet demande
// une relation entre plusieurs tables.
//
// Si author est déjà une colonne de type text,
// il suffit d'écrire :
//
// <p>Auteur : {book.author}</p>
//
// ==================================================
// 13. SI AUCUNE AUTHENTIFICATION N'EST DEMANDÉE
// ==================================================
//
// Supprimer les anciens imports liés à :
//
// requireUser
// getCurrentUser
//
// Supprimer les appels à ces fonctions.
//
// Supprimer les conditions liées à user
// si les actions sont accessibles à tout le monde.
//
// Si aucune réservation n'est demandée,
// supprimer également le code des réservations.
//
// Conserver async devant la fonction principale,
// car on utilise toujours await.
//
// Si une authentification est demandée,
// adapter les contrôles d'accès dans la page
// et dans les Server Actions.
//
// ==================================================
// 14. SI LE PROF DEMANDE UNE REDIRECTION
// ==================================================
//
// Exemple : après avoir supprimé un livre,
// revenir automatiquement à la liste.
//
// Je vais dans actions.ts > deleteBook.
//
// Si retour à l'accueil :
//
// redirect("/")
//
// Si retour à la liste des produits :
//
// redirect("/products")
//
// Ne pas gérer cette redirection dans la page de détail.
//
// Toujours mettre revalidatePath avant redirect.
//
// ==================================================
// 15. CE QUE JE NE DOIS PAS CHANGER
// ==================================================
//
// Conserver le principe de :
//
// params: Promise<{ id: string }>
//
// const { id } = await params
//
// db.select()
//
// .where(eq(...))
//
// notFound()
//
// Le lien Link pour modifier.
//
// Le formulaire form action pour supprimer.
//
// Les classes Tailwind existantes.
//
// Ne pas écrire db.delete() directement dans cette page.
//
// Ne pas ajouter "use client".
//
// Ne pas utiliser onClick ou useState.
//
// Ne pas utiliser un lien pour supprimer un élément.
//
// Toujours avoir un seul h1 par page.
//
// ==================================================
// RÉSUMÉ RAPIDE — QUOI FAIRE À L'EXAMEN ?
// ==================================================
//
// 1. Ouvrir app/books/[id]/page.tsx.
//
// 2. Adapter les imports.
//
// 3. Renommer les variables et la fonction principale.
//
// 4. Récupérer et vérifier l'identifiant.
//
// 5. Adapter db.select() à la nouvelle table.
//
// 6. Vérifier que l'élément existe.
//
// 7. Afficher les informations demandées.
//
// 8. Adapter le lien Modifier.
//
// 9. Adapter deleteAction et le bouton Supprimer.
//
// 10. Adapter le lien de retour.
//
// 11. Adapter l'authentification si nécessaire.
//
// 12. Enregistrer avec CTRL + S.
//
// ==================================================
// LES TROIS CHOSES À RETENIR ABSOLUMENT
// ==================================================
//
// AFFICHER :
//
// db.select().from(booksTable)
//   .where(eq(booksTable.id, bookId))
//
// MODIFIER :
//
// <Link href={`/books/${book.id}/edit`}>
//   Modifier
// </Link>
//
// SUPPRIMER :
//
// const deleteAction = deleteBook.bind(null, book.id)
//
// <form action={deleteAction}>
//   <Button variant="danger">Supprimer</Button>
// </form>
//
// ==================================================

// le code devient:

//import Link from "next/link"
//import { notFound } from "next/navigation"
//import { db } from "@/db"
//import { booksTable } from "@/db/schema"
//import { eq } from "drizzle-orm"
//import { deleteBook } from "../actions"
//import Button from "@/components/Button"

//export const dynamic = "force-dynamic"

//export default async function BookDetailPage({
//  params,
//}: {
//  params: Promise<{ id: string }>
//}) {
//  const { id } = await params
//  const bookId = Number(id)

//  if (
//    !Number.isInteger(bookId) ||
//    bookId < 1 ||
//    bookId > 2147483647
//  ) {
//    notFound()
//  }

//  const [book] = await db
//    .select()
//    .from(booksTable)
//    .where(eq(booksTable.id, bookId))
//   .limit(1)

//  if (!book) {
//    notFound()
//  }

//  const deleteAction = deleteBook.bind(null, book.id)

//  return (
//    <section className="mx-auto max-w-4xl px-6 py-10">
//      <Link href="/" className="text-sm font-semibold text-blue-600">
//        ← Retour à la bibliothèque
//      </Link>

//      <article className="mt-6 rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
//        <h1 className="text-3xl font-extrabold text-[#05203c]">
//          {book.title}
//        </h1>

//        <p className="mt-3 text-lg text-gray-700">
//          Auteur : {book.author}
//        </p>

//        <p className="mt-2 text-sm text-gray-500">
//          Ajouté le {book.createdAt.toLocaleDateString("fr-BE")}
//        </p>

//       <div className="mt-8 border-t pt-6">
//          <h2 className="text-xl font-bold text-[#05203c]">
//            Résumé
//          </h2>

//          <p className="mt-4 whitespace-pre-wrap text-gray-700">
//            {book.summary}
//          </p>
//        </div>

//        <div className="mt-8 flex flex-wrap gap-4 border-t pt-6">
//          <Link
//            href={`/books/${book.id}/edit`}
//            className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
//          >
//            Modifier
//          </Link>

//          <form action={deleteAction}>
//           <Button variant="danger">Supprimer</Button>
//          </form>
//        </div>
//      </article>
//    </section>
//  )
//}

// ==================================================
// ÉTAPE 7 — CRÉER UNE CARTE : BookCard.tsx
// ==================================================
//
// À QUOI SERT CE FICHIER ?
//
// BookCard.tsx --> Affiche UN livre.
// app/page.tsx --> Affiche TOUS les livres.
//
// La carte est réutilisée pour chaque livre
// enregistré dans PostgreSQL.
//
// ==================================================
// 1. OÙ ALLER DANS VS CODE ?
// ==================================================
//
// VS Code > components > TripCard.tsx
//
// Clic droit > Rename.
//
// Selon le sujet du professeur :
//
// Bibliothèque --> BookCard.tsx
// Magasin      --> ProductCard.tsx
// École        --> StudentCard.tsx
// Voyage       --> TripCard.tsx
//
// Si le fichier n'existe pas :
//
// Clic droit sur components > New File > BookCard.tsx.
//
// ==================================================
// 2. QUELLES PARTIES DE L'ÉNONCÉ LIRE ?
// ==================================================
//
// Partie 3 : Données à stocker.
// --> Pour connaître les noms des champs.
//
// Partie 4 : Pages à réaliser.
// --> Pour savoir quelles informations afficher
//     dans la liste des éléments.
//
// Partie 5 : Contraintes techniques.
// --> Pour connaître les règles sur les composants,
//     le design Tailwind et le HTML.
//
// ==================================================
// 3. EXEMPLE COMPLET POUR UNE BIBLIOTHÈQUE
// ==================================================
//
// import Link from "next/link"
// import type { booksTable } from "@/db/schema"
//
// type Book = typeof booksTable.$inferSelect
//
// export default function BookCard({ book }: { book: Book }) {
//   return (
//     <article className="flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
//
//       <h2 className="text-xl font-extrabold text-[#05203c]">
//         <Link
//           href={`/books/${book.id}`}
//           className="hover:text-blue-600"
//         >
//           {book.title}
//         </Link>
//       </h2>
//
//       <p className="mt-2 text-sm font-semibold text-gray-700">
//         Auteur : {book.author}
//       </p>
//
//       <p className="mt-2 text-sm text-gray-500">
//         Ajouté le {book.createdAt.toLocaleDateString("fr-BE")}
//       </p>
//
//       <p className="mb-6 mt-4 text-gray-600">
//         {book.summary.length > 120
//           ? book.summary.slice(0, 120) + "..."
//           : book.summary}
//       </p>
//
//       <Link
//         href={`/books/${book.id}`}
//         className="mt-auto rounded-xl bg-blue-600 px-4 py-3 text-center font-semibold text-white hover:bg-blue-700"
//       >
//         Voir le livre
//       </Link>
//
//     </article>
//   )
// }
//
// ==================================================
// 4. MODIFIER LES IMPORTS ET LE TYPE
// ==================================================
//
// SI LE PROF DEMANDE UNE BIBLIOTHÈQUE :
//
// import type { booksTable } from "@/db/schema"
//
// type Book = typeof booksTable.$inferSelect
//
// export default function BookCard({ book }: { book: Book })
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UN MAGASIN :
//
// import type { productsTable } from "@/db/schema"
//
// type Product = typeof productsTable.$inferSelect
//
// export default function ProductCard({ product }: { product: Product })
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UNE ÉCOLE :
//
// import type { studentsTable } from "@/db/schema"
//
// type Student = typeof studentsTable.$inferSelect
//
// export default function StudentCard({ student }: { student: Student })
//
// --------------------------------------------------
//
// COMMENT COMPRENDRE CE CODE ?
//
// booksTable --> La table dans schema.ts.
//
// Book --> Le type contenant les données d'un livre.
//
// book --> Le livre que je souhaite afficher.
//
// BookCard --> Le nom du composant.
//
// Toujours conserver :
//
// import Link from "next/link"
//
// ==================================================
// 5. COMMENT SAVOIR QUOI AFFICHER DANS LA CARTE ?
// ==================================================
//
// Regarder la partie 4 de l'énoncé.
//
// Exemple : le professeur demande d'afficher :
//
// - Le titre.
// - L'auteur.
// - La date d'ajout.
// - Un extrait du résumé.
//
// Je dois donc utiliser :
//
// book.title
// book.author
// book.createdAt
// book.summary
//
// Les noms des champs viennent de db/schema.ts.
//
// Supprimer les anciennes informations de MonVoyage
// qui ne correspondent plus au nouveau sujet.
//
// ==================================================
// 6. QUEL CODE UTILISER POUR AFFICHER LES DONNÉES ?
// ==================================================
//
// SI LE PROF DEMANDE UN TITRE OU UN NOM :
//
// <h2>{book.title}</h2>
//
// <h2>{product.name}</h2>
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UN TEXTE COURT :
//
// <p>Auteur : {book.author}</p>
//
// <p>Destination : {trip.destination}</p>
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UN NOMBRE ENTIER :
//
// <p>Quantité : {product.quantity}</p>
//
// <p>Nombre de places : {trip.seats}</p>
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UN PRIX :
//
// <p>{Number(product.price).toFixed(2)} €</p>
//
// Pour afficher le prix au format français :
//
// <p>
//   {Number(product.price).toLocaleString("fr-BE", {
//     style: "currency",
//     currency: "EUR",
//   })}
// </p>
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UNE DATE DE CRÉATION :
//
// <p>{book.createdAt.toLocaleDateString("fr-BE")}</p>
//
// Exemple : 18/12/2026.
//
// Si le professeur demande également l'heure :
//
// <p>{book.createdAt.toLocaleString("fr-BE")}</p>
//
// Ces méthodes supposent que createdAt
// est un objet Date.
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UNE DATE SANS HEURE :
//
// <p>{trip.departureDate}</p>
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UNE VALEUR OUI / NON :
//
// <p>{product.available ? "Oui" : "Non"}</p>
//
// Ou :
//
// <p>{product.available ? "Disponible" : "Indisponible"}</p>
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UN CHAMP FACULTATIF :
//
// <p>{product.description ?? "Non renseigné"}</p>
//
// ==================================================
// 7. SI LE PROF DEMANDE UN TITRE CLIQUABLE
// ==================================================
//
// Je dois placer le titre dans un Link.
//
// SI BIBLIOTHÈQUE :
//
// <h2>
//   <Link href={`/books/${book.id}`}>
//     {book.title}
//   </Link>
// </h2>
//
// SI MAGASIN :
//
// <h2>
//   <Link href={`/products/${product.id}`}>
//     {product.name}
//   </Link>
// </h2>
//
// SI ÉCOLE :
//
// <h2>
//   <Link href={`/students/${student.id}`}>
//     {student.name}
//   </Link>
// </h2>
//
// COMMENT COMPRENDRE CE CODE ?
//
// Si book.id = 5, le lien ouvre /books/5.
//
// Cette adresse correspond au fichier :
//
// app/books/[id]/page.tsx
//
// C'est la page de détail créée précédemment.
//
// ==================================================
// 8. SI LE PROF DEMANDE UN EXTRAIT DU TEXTE
// ==================================================
//
// Exemple : afficher seulement les 120 premiers
// caractères du résumé.
//
// <p>
//   {book.summary.length > 120
//     ? book.summary.slice(0, 120) + "..."
//     : book.summary}
// </p>
//
// EXPLICATION :
//
// length --> Nombre de caractères du résumé.
//
// slice(0, 120) --> Récupère les 120 premiers caractères.
//
// + "..." --> Ajoute trois points à la fin.
//
// Si le résumé contient moins de 120 caractères
// ou exactement 120, il est affiché entièrement.
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UN EXTRAIT DE 50 CARACTÈRES :
//
// {book.summary.length > 50
//   ? book.summary.slice(0, 50) + "..."
//   : book.summary}
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UN EXTRAIT DE DESCRIPTION :
//
// {product.description.length > 120
//   ? product.description.slice(0, 120) + "..."
//   : product.description}
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE LE TEXTE COMPLET :
//
// <p>{book.summary}</p>
//
// ATTENTION :
//
// Si le champ est facultatif et peut être NULL,
// vérifier sa valeur avant d'utiliser length ou slice.
//
// ==================================================
// 9. SI LE PROF DEMANDE UN LIEN "VOIR PLUS"
// ==================================================
//
// SI BIBLIOTHÈQUE :
//
// <Link href={`/books/${book.id}`}>
//   Voir le livre
// </Link>
//
// SI MAGASIN :
//
// <Link href={`/products/${product.id}`}>
//   Voir le produit
// </Link>
//
// SI ÉCOLE :
//
// <Link href={`/students/${student.id}`}>
//   Voir l'étudiant
// </Link>
//
// Adapter uniquement le chemin et le texte.
//
// Ce lien ouvre la page de détail.
//
// Si le professeur ne demande pas ce lien,
// il n'est pas obligatoire de l'ajouter.
//
// ==================================================
// 10. SI LE PROF DEMANDE UN LIEN MODIFIER
// ==================================================
//
// Si le professeur veut pouvoir modifier un élément
// directement depuis la liste :
//
// <Link href={`/books/${book.id}/edit`}>
//   Modifier
// </Link>
//
// Pour un produit :
//
// <Link href={`/products/${product.id}/edit`}>
//   Modifier
// </Link>
//
// Ce lien ouvre la page de modification.
//
// À ajouter uniquement si nécessaire.
//
// ==================================================
// 11. COMMENT UTILISER BOOKCARD DANS LA LISTE ?
// ==================================================
//
// BookCard affiche seulement UN livre.
//
// Pour afficher TOUS les livres, je vais dans :
//
// app/page.tsx
//
// J'importe le composant :
//
// import BookCard from "@/components/BookCard"
//
// Je récupère les livres depuis PostgreSQL :
//
// const books = await db.select().from(booksTable)
//
// Puis j'affiche une carte pour chaque livre :
//
// <ul>
//   {books.map((book) => (
//     <li key={book.id}>
//       <BookCard book={book} />
//     </li>
//   ))}
// </ul>
//
// EXPLICATION :
//
// books --> Tous les livres.
//
// book --> Un seul livre.
//
// map() --> Répète le composant pour chaque livre.
//
// key={book.id} --> Identifie chaque élément de la liste.
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UN MAGASIN :
//
// <ul>
//   {products.map((product) => (
//     <li key={product.id}>
//       <ProductCard product={product} />
//     </li>
//   ))}
// </ul>
//
// Attention : cette partie sera réalisée
// dans la page qui affiche la liste.
//
// ==================================================
// 12. CE QUE JE NE DOIS PAS CHANGER
// ==================================================
//
// Conserver :
//
// import Link from "next/link"
//
// La structure <article>.
//
// Les classes Tailwind existantes.
//
// Le principe de recevoir un élément en paramètre.
//
// Ne pas mettre h1 dans chaque carte.
//
// Utiliser h2 pour le titre de la carte.
//
// Ne pas faire db.select() dans BookCard.
//
// Dans notre structure, les données sont récupérées
// dans app/page.tsx puis transmises à BookCard.
//
// Ne pas ajouter "use client", onClick ou useState.
//
// ==================================================
// RÉSUMÉ RAPIDE — QUOI FAIRE À L'EXAMEN ?
// ==================================================
//
// 1. Aller dans components.
//
// 2. Renommer TripCard.tsx selon le sujet.
//
// 3. Modifier l'import de la table.
//
// 4. Modifier les noms Book, book et BookCard.
//
// 5. Regarder les informations demandées dans l'énoncé.
//
// 6. Supprimer les anciennes informations inutiles.
//
// 7. Afficher les nouveaux champs.
//
// 8. Adapter le lien vers la page de détail.
//
// 9. Adapter la longueur de l'extrait si nécessaire.
//
// 10. Adapter le texte du lien "Voir plus".
//
// 11. Enregistrer avec CTRL + S.
//
// ==================================================
// EXEMPLE : SI LE PROF DEMANDE UN MAGASIN
// ==================================================
//
// TripCard.tsx --> ProductCard.tsx
// tripsTable   --> productsTable
// Trip         --> Product
// trip         --> product
// TripCard     --> ProductCard
// /voyages/    --> /products/
//
// Afficher ensuite les champs demandés :
//
// <h2>{product.name}</h2>
// <p>{product.description}</p>
// <p>{product.quantity}</p>
// <p>{Number(product.price).toFixed(2)} €</p>
//
// ==================================================
// CE QU'IL FAUT RETENIR ABSOLUMENT
// ==================================================
//
// schema.ts        --> Définit les données.
//
// BookCard.tsx     --> Affiche UN livre.
//
// app/page.tsx     --> Affiche TOUS les livres.
//
// [id]/page.tsx    --> Affiche les détails d'un livre.
//
// ==================================================

// ==================================================
// ÉTAPE 8 — PAGE D'ACCUEIL : app/page.tsx
// ==================================================
//
// À QUOI SERT CE FICHIER ?
//
// 1. Récupérer tous les éléments dans PostgreSQL.
// 2. Trier les éléments selon les consignes.
// 3. Afficher une carte pour chaque élément.
// 4. Afficher un lien permettant d'ajouter un élément.
//
// ==================================================
// 1. OÙ ALLER DANS VS CODE ?
// ==================================================
//
// Regarder la partie 4 : Pages à réaliser.
//
// Si le professeur demande la liste sur "/" :
//
// app/page.tsx
//
// Si le professeur demande la liste sur "/products" :
//
// app/products/page.tsx
//
// Si le professeur demande la liste sur "/students" :
//
// app/students/page.tsx
//
// Le chemin du fichier dépend de l'adresse
// demandée dans l'énoncé.
//
// ==================================================
// 2. EXEMPLE COMPLET POUR UNE BIBLIOTHÈQUE
// ==================================================
//
// import Link from "next/link"
// import { db } from "@/db"
// import { booksTable } from "@/db/schema"
// import { desc } from "drizzle-orm"
// import BookCard from "@/components/BookCard"
//
// export const dynamic = "force-dynamic"
//
// export default async function HomePage() {
//
//   const books = await db
//     .select()
//     .from(booksTable)
//     .orderBy(desc(booksTable.createdAt))
//
//   return (
//     <section className="mx-auto max-w-7xl px-6 py-10">
//
//       <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
//
//         <h1 className="text-3xl font-extrabold text-[#05203c]">
//           Ma Bibliothèque
//         </h1>
//
//         <Link
//           href="/books/new"
//           className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
//         >
//           + Ajouter un livre
//         </Link>
//
//       </div>
//
//       <p className="mb-6 text-gray-600">
//         Nombre de livres : {books.length}
//       </p>
//
//       {books.length === 0 ? (
//
//         <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center">
//
//           <p className="text-gray-600">
//             Aucun livre dans votre bibliothèque.
//           </p>
//
//           <Link
//             href="/books/new"
//             className="mt-4 inline-block font-semibold text-blue-600"
//           >
//             Ajouter votre premier livre
//           </Link>
//
//         </div>
//
//       ) : (
//
//         <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
//
//           {books.map((book) => (
//             <li key={book.id}>
//               <BookCard book={book} />
//             </li>
//           ))}
//
//         </ul>
//
//       )}
//
//     </section>
//   )
// }
//
// ==================================================
// 3. MODIFIER LES IMPORTS SELON LE SUJET
// ==================================================
//
// SI LE PROF DEMANDE UNE BIBLIOTHÈQUE :
//
// import { booksTable } from "@/db/schema"
// import BookCard from "@/components/BookCard"
//
// SI LE PROF DEMANDE UN MAGASIN :
//
// import { productsTable } from "@/db/schema"
// import ProductCard from "@/components/ProductCard"
//
// SI LE PROF DEMANDE UNE ÉCOLE :
//
// import { studentsTable } from "@/db/schema"
// import StudentCard from "@/components/StudentCard"
//
// COMMENT SAVOIR QUOI IMPORTER ?
//
// Regarder le nom de la table dans db/schema.ts.
//
// Regarder le nom du composant Card dans components.
//
// Toujours conserver :
//
// import Link from "next/link"
// import { db } from "@/db"
//
// ==================================================
// 4. RENOMMER LES VARIABLES
// ==================================================
//
// Pour passer de MonVoyage à Ma Bibliothèque :
//
// tripsTable --> booksTable
// TripCard   --> BookCard
// trips      --> books
// trip       --> book
// /voyages   --> /books
//
// Pour passer de MonVoyage à un magasin :
//
// tripsTable --> productsTable
// TripCard   --> ProductCard
// trips      --> products
// trip       --> product
// /voyages   --> /products
//
// ==================================================
// 5. RÉCUPÉRER TOUS LES ÉLÉMENTS
// ==================================================
//
// SI LE PROF DEMANDE TOUS LES LIVRES :
//
// const books = await db.select().from(booksTable)
//
// SI LE PROF DEMANDE TOUS LES PRODUITS :
//
// const products = await db.select().from(productsTable)
//
// SI LE PROF DEMANDE TOUS LES ÉTUDIANTS :
//
// const students = await db.select().from(studentsTable)
//
// EXPLICATION :
//
// select() --> Récupérer les données.
//
// from() --> Dans quelle table ?
//
// Ne pas mettre where() si je souhaite récupérer
// tous les éléments sans condition.
//
// Conserver async devant HomePage,
// car on utilise await.
//
// Conserver export const dynamic = "force-dynamic"
// pour rendre cette page dynamiquement.
//
// ==================================================
// 6. SI LE PROF DEMANDE UN TRI
// ==================================================
//
// CAS A : DU PLUS RÉCENT AU PLUS ANCIEN
//
// import { desc } from "drizzle-orm"
//
// const books = await db
//   .select()
//   .from(booksTable)
//   .orderBy(desc(booksTable.createdAt))
//
// desc = ordre décroissant.
//
// --------------------------------------------------
//
// CAS B : DU PLUS ANCIEN AU PLUS RÉCENT
//
// import { asc } from "drizzle-orm"
//
// const books = await db
//   .select()
//   .from(booksTable)
//   .orderBy(asc(booksTable.createdAt))
//
// asc = ordre croissant.
//
// --------------------------------------------------
//
// CAS C : ORDRE ALPHABÉTIQUE DE A À Z
//
// import { asc } from "drizzle-orm"
//
// .orderBy(asc(booksTable.title))
//
// Pour des produits :
//
// .orderBy(asc(productsTable.name))
//
// --------------------------------------------------
//
// CAS D : ORDRE ALPHABÉTIQUE DE Z À A
//
// import { desc } from "drizzle-orm"
//
// .orderBy(desc(booksTable.title))
//
// --------------------------------------------------
//
// CAS E : DU MOINS CHER AU PLUS CHER
//
// import { asc } from "drizzle-orm"
//
// .orderBy(asc(productsTable.price))
//
// --------------------------------------------------
//
// CAS F : DU PLUS CHER AU MOINS CHER
//
// import { desc } from "drizzle-orm"
//
// .orderBy(desc(productsTable.price))
//
// --------------------------------------------------
//
// CAS G : AUCUN TRI DEMANDÉ
//
// const books = await db.select().from(booksTable)
//
// Supprimer orderBy() et les imports asc ou desc
// s'ils ne sont plus utilisés.
//
// ==================================================
// 7. SI LE PROF DEMANDE UN FILTRE
// ==================================================
//
// Exemple : afficher uniquement les produits disponibles.
//
// import { eq } from "drizzle-orm"
//
// const products = await db
//   .select()
//   .from(productsTable)
//   .where(eq(productsTable.available, true))
//
// --------------------------------------------------
//
// Exemple : afficher les produits d'une catégorie.
//
// const products = await db
//   .select()
//   .from(productsTable)
//   .where(eq(productsTable.category, "electronics"))
//
// --------------------------------------------------
//
// Exemple : afficher les produits à moins de 100 euros.
//
// import { lt } from "drizzle-orm"
//
// const products = await db
//   .select()
//   .from(productsTable)
//   .where(lt(productsTable.price, "100"))
//
// Ici, price est de type numeric retourné en string.
//
// --------------------------------------------------
//
// Je peux également combiner un filtre et un tri.
//
// const products = await db
//   .select()
//   .from(productsTable)
//   .where(eq(productsTable.available, true))
//   .orderBy(asc(productsTable.price))
//
// À faire uniquement si le professeur demande
// de filtrer les éléments.
//
// ==================================================
// 8. MODIFIER LE TITRE DE LA PAGE
// ==================================================
//
// SI BIBLIOTHÈQUE :
//
// <h1>Ma Bibliothèque</h1>
//
// SI MAGASIN :
//
// <h1>Nos produits</h1>
//
// SI ÉCOLE :
//
// <h1>Liste des étudiants</h1>
//
// SI AGENCE DE VOYAGE :
//
// <h1>Nos voyages</h1>
//
// Toujours avoir un seul h1 par page.
//
// Conserver les classes Tailwind existantes.
//
// ==================================================
// 9. SI LE PROF DEMANDE UN LIEN D'AJOUT
// ==================================================
//
// SI BIBLIOTHÈQUE :
//
// <Link href="/books/new">
//   + Ajouter un livre
// </Link>
//
// SI MAGASIN :
//
// <Link href="/products/new">
//   + Ajouter un produit
// </Link>
//
// SI ÉCOLE :
//
// <Link href="/students/new">
//   + Ajouter un étudiant
// </Link>
//
// Ce lien ouvre la page d'ajout créée précédemment.
//
// Vérifier que href correspond exactement
// au chemin demandé dans l'énoncé.
//
// ==================================================
// 10. SI LE PROF DEMANDE LE NOMBRE D'ÉLÉMENTS
// ==================================================
//
// SI BIBLIOTHÈQUE :
//
// <p>Nombre de livres : {books.length}</p>
//
// SI MAGASIN :
//
// <p>Nombre de produits : {products.length}</p>
//
// SI ÉCOLE :
//
// <p>Nombre d'étudiants : {students.length}</p>
//
// length = nombre d'éléments récupérés.
//
// Exemple :
//
// Si books contient 5 livres,
// books.length vaut 5.
//
// Attention : si j'utilise un filtre,
// length compte uniquement les résultats filtrés.
//
// ==================================================
// 11. COMMENT AFFICHER TOUS LES ÉLÉMENTS ?
// ==================================================
//
// SI BIBLIOTHÈQUE :
//
// <ul>
//   {books.map((book) => (
//     <li key={book.id}>
//       <BookCard book={book} />
//     </li>
//   ))}
// </ul>
//
// EXPLICATION :
//
// books --> Tous les livres.
//
// book --> Un seul livre.
//
// map() --> Répète le code pour chaque livre.
//
// key={book.id} --> Identifie chaque élément.
//
// BookCard --> Le composant créé dans components.
//
// book={book} --> Transmet les données du livre
//                 au composant BookCard.
//
// --------------------------------------------------
//
// SI MAGASIN :
//
// <ul>
//   {products.map((product) => (
//     <li key={product.id}>
//       <ProductCard product={product} />
//     </li>
//   ))}
// </ul>
//
// --------------------------------------------------
//
// SI ÉCOLE :
//
// <ul>
//   {students.map((student) => (
//     <li key={student.id}>
//       <StudentCard student={student} />
//     </li>
//   ))}
// </ul>
//
// --------------------------------------------------
//
// IMPORTANT :
//
// Ne pas recréer le contenu des cartes ici.
//
// Les informations affichées dans chaque carte
// sont déjà définies dans BookCard.tsx.
//
// ==================================================
// 12. SI AUCUN ÉLÉMENT N'EXISTE
// ==================================================
//
// Je dois vérifier si la liste est vide.
//
// Pour une bibliothèque :
//
// {books.length === 0 ? (
//
//   <p>Aucun livre disponible.</p>
//
// ) : (
//
//   <ul>
//     {books.map((book) => (
//       <li key={book.id}>
//         <BookCard book={book} />
//       </li>
//     ))}
//   </ul>
//
// )}
//
// COMMENT COMPRENDRE CE CODE ?
//
// books.length === 0
//
// --> Est-ce qu'il y a zéro livre ?
//
// ? --> Si OUI, afficher le message.
//
// : --> Sinon, afficher la liste.
//
// --------------------------------------------------
//
// Pour un magasin :
//
// products.length === 0
//
// Message : Aucun produit disponible.
//
// Pour une école :
//
// students.length === 0
//
// Message : Aucun étudiant enregistré.
//
// ==================================================
// 13. SI LE PROF DEMANDE UNE GRILLE
// ==================================================
//
// Le design se règle avec les classes Tailwind.
//
// UNE COLONNE SUR TOUS LES ÉCRANS :
//
// className="grid grid-cols-1 gap-6"
//
// --------------------------------------------------
//
// DEUX COLONNES SUR ÉCRAN MOYEN :
//
// className="grid gap-6 md:grid-cols-2"
//
// --------------------------------------------------
//
// TROIS COLONNES SUR GRAND ÉCRAN :
//
// className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
//
// --------------------------------------------------
//
// QUATRE COLONNES SUR GRAND ÉCRAN :
//
// className="grid gap-6 md:grid-cols-2 lg:grid-cols-4"
//
// --------------------------------------------------
//
// EXPLICATION :
//
// grid --> Affichage sous forme de grille.
//
// gap-6 --> Espacement entre les cartes.
//
// md:grid-cols-2 --> Deux colonnes sur écran moyen.
//
// lg:grid-cols-3 --> Trois colonnes sur grand écran.
//
// ==================================================
// 14. SI AUCUNE RECHERCHE N'EST DEMANDÉE
// ==================================================
//
// Dans MonVoyage, nous avions une recherche
// permettant de filtrer les voyages.
//
// Si le nouveau sujet ne demande aucune recherche :
//
// Supprimer les anciens imports inutiles :
//
// Hero
// SearchBar
// readFilters
// RawSearchParams
//
// Supprimer les paramètres searchParams
// s'ils ne sont plus utilisés.
//
// Supprimer les anciennes conditions where()
// liées à la recherche de voyages.
//
// Conserver simplement :
//
// const books = await db.select().from(booksTable)
//
// Ajouter orderBy() si un tri est demandé.
//
// ==================================================
// 15. SI AUCUNE AUTHENTIFICATION N'EST DEMANDÉE
// ==================================================
//
// Supprimer les anciens imports liés à :
//
// getCurrentUser
// requireUser
//
// Supprimer les appels à ces fonctions.
//
// Supprimer les conditions liées à user
// si les fonctionnalités sont accessibles à tous.
//
// Supprimer les anciennes fonctionnalités
// de réservation si elles ne sont pas demandées.
//
// ATTENTION :
//
// Conserver async devant HomePage,
// car on utilise toujours await db.select().
//
// ==================================================
// 16. CE QUE JE NE DOIS PAS CHANGER
// ==================================================
//
// Conserver le principe de :
//
// db.select()
//
// books.map()
//
// <li key={book.id}>
//
// <BookCard book={book} />
//
// La structure HTML ul et li.
//
// Les classes Tailwind existantes.
//
// Ne pas mettre "use client".
//
// Ne pas utiliser useState ou useEffect.
//
// Ne pas utiliser db.query.
//
// Ne pas recréer les cartes dans cette page.
//
// ==================================================
// RÉSUMÉ RAPIDE — QUOI FAIRE À L'EXAMEN ?
// ==================================================
//
// 1. Ouvrir app/page.tsx ou la route demandée.
//
// 2. Modifier l'import de la table.
//
// 3. Modifier l'import du composant Card.
//
// 4. Renommer les variables trips et trip.
//
// 5. Récupérer les éléments avec db.select().
//
// 6. Ajouter le tri demandé avec orderBy().
//
// 7. Ajouter un filtre si nécessaire.
//
// 8. Modifier le titre h1.
//
// 9. Modifier le lien d'ajout.
//
// 10. Adapter le compteur d'éléments.
//
// 11. Adapter le message si la liste est vide.
//
// 12. Afficher les cartes avec map().
//
// 13. Supprimer les anciennes fonctionnalités inutiles.
//
// 14. Enregistrer avec CTRL + S.
//
// ==================================================
// EXEMPLE : SI LE PROF DEMANDE UN MAGASIN
// ==================================================
//
// tripsTable --> productsTable
// TripCard   --> ProductCard
// trips      --> products
// trip       --> product
//
// Récupérer les produits :
//
// const products = await db
//   .select()
//   .from(productsTable)
//
// Modifier le titre :
//
// <h1>Nos produits</h1>
//
// Modifier le lien d'ajout :
//
// <Link href="/products/new">Ajouter un produit</Link>
//
// Modifier le compteur :
//
// <p>Nombre de produits : {products.length}</p>
//
// Modifier les cartes :
//
// <ul>
//   {products.map((product) => (
//     <li key={product.id}>
//       <ProductCard product={product} />
//     </li>
//   ))}
// </ul>
//
// ==================================================
// LES COMMANDES À CONNAÎTRE ABSOLUMENT
// ==================================================
//
// select()  --> Récupérer les données.
//
// from()    --> Choisir la table.
//
// where()   --> Filtrer les données.
//
// orderBy() --> Trier les données.
//
// asc()     --> Ordre croissant.
//
// desc()    --> Ordre décroissant.
//
// map()     --> Répéter un composant.
//
// length    --> Compter les éléments.
//
// ==================================================

// ==================================================
// ÉTAPE 9 — BARRE DE NAVIGATION : Header.tsx
// ==================================================
//
// À QUOI SERT CE FICHIER ?
//
// 1. Afficher le nom du site.
// 2. Permettre de naviguer entre les pages.
// 3. Afficher les liens d'ajout, de connexion, etc.
// 4. Définir l'apparence de la barre de navigation.
//
// ==================================================
// 1. OÙ ALLER DANS VS CODE ?
// ==================================================
//
// VS Code > components > Header.tsx
//
// Si le fichier n'existe pas :
//
// Clic droit sur components > New File > Header.tsx.
//
// Ne pas renommer ce fichier si le sujet change.
//
// Header.tsx reste Header.tsx,
// peu importe le sujet du professeur.
//
// ==================================================
// 2. QUELLES PARTIES DE L'ÉNONCÉ LIRE ?
// ==================================================
//
// Partie 2 : Contexte.
// --> Pour connaître le nom et le sujet du site.
//
// Partie 4 : Pages à réaliser.
// --> Pour connaître les liens de navigation.
//
// Partie 5 : Contraintes techniques.
// --> Pour respecter le HTML et le design demandé.
//
// ==================================================
// 3. EXEMPLE COMPLET POUR UNE BIBLIOTHÈQUE
// ==================================================
//
// import Link from "next/link"
//
// export default function Header() {
//   return (
//     <header className="bg-[#05203c] text-white">
//
//       <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-5">
//
//         <Link href="/" className="text-2xl font-extrabold">
//           Ma Bibliothèque
//         </Link>
//
//         <div className="flex flex-wrap items-center gap-6">
//
//           <Link href="/" className="font-semibold hover:text-blue-300">
//             Accueil
//           </Link>
//
//           <Link
//             href="/books/new"
//             className="rounded-xl bg-blue-600 px-4 py-2 font-semibold hover:bg-blue-700"
//           >
//             + Ajouter un livre
//           </Link>
//
//         </div>
//
//       </nav>
//
//     </header>
//   )
// }
//
// ==================================================
// 4. MODIFIER LE NOM DU SITE
// ==================================================
//
// Chercher le premier Link dans Header.tsx.
//
// SI LE PROF DEMANDE UNE BIBLIOTHÈQUE :
//
// <Link href="/">Ma Bibliothèque</Link>
//
// SI LE PROF DEMANDE UN MAGASIN :
//
// <Link href="/">MonMagasin</Link>
//
// SI LE PROF DEMANDE UNE ÉCOLE :
//
// <Link href="/">MonÉcole</Link>
//
// SI LE PROF DEMANDE UNE AGENCE DE VOYAGE :
//
// <Link href="/">MonVoyage</Link>
//
// Je modifie uniquement le texte.
//
// Je conserve href="/" pour permettre de revenir
// à la page d'accueil en cliquant sur le nom du site.
//
// ==================================================
// 5. SI LE PROF DEMANDE UN MENU DE NAVIGATION
// ==================================================
//
// Regarder les routes dans la partie 4 de l'énoncé.
//
// SI LE PROF DEMANDE UNE PAGE D'ACCUEIL :
//
// <Link href="/">Accueil</Link>
//
// SI LE PROF DEMANDE UNE LISTE DE LIVRES :
//
// <Link href="/books">Livres</Link>
//
// SI LE PROF DEMANDE UNE LISTE DE PRODUITS :
//
// <Link href="/products">Produits</Link>
//
// SI LE PROF DEMANDE UNE LISTE D'ÉTUDIANTS :
//
// <Link href="/students">Étudiants</Link>
//
// SI LE PROF DEMANDE UNE LISTE DE COMMANDES :
//
// <Link href="/orders">Commandes</Link>
//
// SI LE PROF DEMANDE UNE LISTE DE RÉSERVATIONS :
//
// <Link href="/reservations">Mes réservations</Link>
//
// ATTENTION :
//
// Chaque lien doit correspondre à une page existante.
//
// href="/"             --> app/page.tsx
// href="/products"     --> app/products/page.tsx
// href="/students"     --> app/students/page.tsx
// href="/orders"       --> app/orders/page.tsx
// href="/reservations" --> app/reservations/page.tsx
//
// Si la liste des livres est directement sur "/",
// inutile de créer un lien vers "/books"
// si cette route n'existe pas.
//
// ==================================================
// 6. SI LE PROF DEMANDE UN LIEN D'AJOUT
// ==================================================
//
// SI BIBLIOTHÈQUE :
//
// <Link href="/books/new">
//   + Ajouter un livre
// </Link>
//
// SI MAGASIN :
//
// <Link href="/products/new">
//   + Ajouter un produit
// </Link>
//
// SI ÉCOLE :
//
// <Link href="/students/new">
//   + Ajouter un étudiant
// </Link>
//
// SI AGENCE DE VOYAGE :
//
// <Link href="/voyages/new">
//   + Ajouter un voyage
// </Link>
//
// Je modifie deux choses :
//
// 1. href --> L'adresse de la page.
// 2. Le texte affiché dans le menu.
//
// Conserver les classes Tailwind pour le design.
//
// ==================================================
// 7. SI AUCUNE AUTHENTIFICATION N'EST DEMANDÉE
// ==================================================
//
// Dans MonVoyage, nous avions une connexion
// et une inscription pour les utilisateurs.
//
// Si le professeur ne demande pas ces fonctionnalités :
//
// A. Supprimer l'import :
//
// import { getCurrentUser } from "@/lib/auth"
//
// B. Supprimer l'import de logoutUser.
//
// C. Supprimer cette ligne :
//
// const user = await getCurrentUser()
//
// D. Supprimer les conditions liées à user.
//
// Exemple :
//
// {user ? (...) : (...)}
//
// E. Supprimer les anciens liens et boutons :
//
// Connexion
// Inscription
// Déconnexion
// Mes réservations (si non demandées)
//
// F. Si aucun await ne reste,
// supprimer async devant la fonction Header.
//
// AVANT :
//
// export default async function Header()
//
// APRÈS :
//
// export default function Header()
//
// ==================================================
// 8. SI UNE AUTHENTIFICATION EST DEMANDÉE
// ==================================================
//
// Conserver ou adapter la logique de MonVoyage.
//
// Conserver :
//
// const user = await getCurrentUser()
//
// Conserver async devant Header.
//
// SI LE PROF DEMANDE UNE PAGE DE CONNEXION :
//
// <Link href="/login">Connexion</Link>
//
// SI LE PROF DEMANDE UNE PAGE D'INSCRIPTION :
//
// <Link href="/register">Inscription</Link>
//
// SI LE PROF DEMANDE UNE DÉCONNEXION :
//
// <form action={logoutUser}>
//   <button type="submit">Déconnexion</button>
// </form>
//
// SI LE PROF DEMANDE D'AFFICHER LE NOM DE L'UTILISATEUR :
//
// {user && <p>Bonjour, {user.name}</p>}
//
// SI LE PROF DEMANDE DES LIENS UNIQUEMENT
// POUR LES UTILISATEURS CONNECTÉS :
//
// {user && (
//   <Link href="/reservations">Mes réservations</Link>
// )}
//
// SI LE PROF DEMANDE DES LIENS UNIQUEMENT
// POUR LES UTILISATEURS NON CONNECTÉS :
//
// {!user && (
//   <Link href="/login">Connexion</Link>
// )}
//
// ATTENTION :
//
// Masquer un lien ne sécurise pas une page.
//
// Si des droits d'accès sont demandés,
// les vérifier aussi dans les pages et actions.ts.
//
// ==================================================
// 9. SI LE PROF DEMANDE UNE AUTRE COULEUR
// ==================================================
//
// Modifier les classes Tailwind dans <header>.
//
// BLEU FONCÉ :
//
// <header className="bg-[#05203c] text-white">
//
// NOIR :
//
// <header className="bg-black text-white">
//
// BLANC :
//
// <header className="bg-white text-black">
//
// VERT :
//
// <header className="bg-green-700 text-white">
//
// ROUGE :
//
// <header className="bg-red-700 text-white">
//
// EXPLICATION :
//
// bg-   --> Couleur de fond.
// text- --> Couleur du texte.
//
// ==================================================
// 10. SI LE PROF DEMANDE DE MODIFIER LE DESIGN
// ==================================================
//
// POUR ESPACER LES LIENS :
//
// gap-4 --> Espacement moyen.
// gap-6 --> Espacement plus important.
// gap-8 --> Espacement encore plus important.
//
// POUR AGRANDIR LE NOM DU SITE :
//
// text-xl  --> Grand texte.
// text-2xl --> Texte plus grand.
// text-3xl --> Très grand texte.
//
// POUR METTRE LE TEXTE EN GRAS :
//
// font-semibold
// font-bold
// font-extrabold
//
// POUR ARRONDIR UN BOUTON :
//
// rounded-lg
// rounded-xl
// rounded-full
//
// POUR CHANGER LA COULEUR AU SURVOL :
//
// hover:bg-blue-700
// hover:text-blue-300
//
// ==================================================
// 11. COMMENT AFFICHER HEADER SUR TOUTES LES PAGES ?
// ==================================================
//
// Aller dans app/layout.tsx.
//
// Vérifier que Header est importé :
//
// import Header from "@/components/Header"
//
// Puis vérifier que Header est utilisé :
//
// <body>
//   <Header />
//   <main>{children}</main>
//   <Footer />
// </body>
//
// Grâce à layout.tsx, Header apparaît
// automatiquement sur toutes les pages.
//
// Ne pas ajouter Header manuellement
// dans chaque fichier page.tsx.
//
// ==================================================
// 12. CE QUE JE NE DOIS PAS CHANGER
// ==================================================
//
// Conserver :
//
// import Link from "next/link"
//
// export default function Header()
//
// <header> --> En-tête du site.
//
// <nav> --> Menu de navigation.
//
// <Link> --> Navigation entre les pages.
//
// Les classes Tailwind pour le design.
//
// Ne pas ajouter "use client".
//
// Ne pas utiliser onClick pour naviguer.
//
// Ne pas mettre h1 dans Header,
// car chaque page possède déjà son propre h1.
//
// ==================================================
// RÉSUMÉ RAPIDE — QUOI FAIRE À L'EXAMEN ?
// ==================================================
//
// 1. Ouvrir components/Header.tsx.
//
// 2. Modifier le nom du site.
//
// 3. Regarder les routes demandées dans l'énoncé.
//
// 4. Supprimer les anciens liens de MonVoyage.
//
// 5. Ajouter les nouveaux liens.
//
// 6. Adapter le lien d'ajout.
//
// 7. Conserver ou supprimer l'authentification
//    selon les consignes.
//
// 8. Adapter les couleurs si nécessaire.
//
// 9. Vérifier que Header est utilisé dans layout.tsx.
//
// 10. Enregistrer avec CTRL + S.
//
// ==================================================
// EXEMPLE : SI LE PROF DEMANDE UN MAGASIN
// ==================================================
//
// MonVoyage          --> MonMagasin
// /voyages           --> /products
// /voyages/new       --> /products/new
// Ajouter un voyage  --> Ajouter un produit
//
// Supprimer Connexion, Inscription et Réservations
// si ces fonctionnalités ne sont pas demandées.
//
// Le reste de la structure reste identique.
//
// ==================================================
// CE QU'IL FAUT RETENIR ABSOLUMENT
// ==================================================
//
// Header.tsx --> Barre de navigation.
//
// Footer.tsx --> Pied de page.
//
// layout.tsx --> Structure commune à toutes les pages.
//
// page.tsx   --> Contenu spécifique de chaque page.
//
// ==================================================

// ==================================================
// ÉTAPE 10 — PIED DE PAGE : Footer.tsx
// ==================================================
//
// À QUOI SERT CE FICHIER ?
//
// 1. Afficher le nom du site en bas de page.
// 2. Afficher une courte description du site.
// 3. Afficher des liens de navigation.
// 4. Afficher le copyright et l'année actuelle.
//
// ==================================================
// 1. OÙ ALLER DANS VS CODE ?
// ==================================================
//
// VS Code > components > Footer.tsx
//
// Si le fichier n'existe pas :
//
// Clic droit sur components > New File > Footer.tsx.
//
// Ne pas renommer ce fichier si le sujet change.
//
// Footer.tsx reste Footer.tsx.
//
// ==================================================
// 2. QUELLES PARTIES DE L'ÉNONCÉ LIRE ?
// ==================================================
//
// Partie 2 : Contexte.
// --> Pour connaître le nom et le sujet du site.
//
// Partie 4 : Pages à réaliser.
// --> Pour connaître les liens de navigation.
//
// Partie 5 : Contraintes techniques.
// --> Pour respecter le HTML et le design demandé.
//
// ==================================================
// 3. EXEMPLE COMPLET POUR UNE BIBLIOTHÈQUE
// ==================================================
//
// import Link from "next/link"
//
// export default function Footer() {
//   return (
//     <footer className="mt-12 bg-[#05203c] text-white">
//
//       <div className="mx-auto max-w-7xl px-6 py-10">
//
//         <div className="grid gap-8 md:grid-cols-2">
//
//           <div>
//             <h2 className="text-xl font-extrabold">
//               Ma Bibliothèque
//             </h2>
//
//             <p className="mt-3 text-sm text-gray-300">
//               Gérez votre collection de livres simplement.
//             </p>
//           </div>
//
//           <div>
//             <h2 className="font-bold">Navigation</h2>
//
//             <nav className="mt-3 flex flex-col gap-2 text-sm text-gray-300">
//
//               <Link href="/" className="hover:text-white">
//                 Accueil
//               </Link>
//
//               <Link
//                 href="/books/new"
//                 className="hover:text-white"
//               >
//                 Ajouter un livre
//               </Link>
//
//             </nav>
//           </div>
//
//         </div>
//
//         <div className="mt-8 border-t border-gray-600 pt-6 text-center text-sm text-gray-300">
//
//           © {new Date().getFullYear()} Ma Bibliothèque
//           — Projet TechnoWeb ECAM
//
//         </div>
//
//       </div>
//
//     </footer>
//   )
// }
//
// ==================================================
// 4. MODIFIER LE NOM DU SITE
// ==================================================
//
// Chercher le premier h2 dans Footer.tsx.
//
// SI LE PROF DEMANDE UNE BIBLIOTHÈQUE :
//
// <h2>Ma Bibliothèque</h2>
//
// SI LE PROF DEMANDE UN MAGASIN :
//
// <h2>MonMagasin</h2>
//
// SI LE PROF DEMANDE UNE ÉCOLE :
//
// <h2>MonÉcole</h2>
//
// SI LE PROF DEMANDE UNE AGENCE DE VOYAGE :
//
// <h2>MonVoyage</h2>
//
// ATTENTION :
//
// Le nom du site apparaît à deux endroits :
//
// 1. Dans le titre h2.
// 2. Dans le copyright en bas du fichier.
//
// Modifier les deux.
//
// ==================================================
// 5. MODIFIER LA DESCRIPTION DU SITE
// ==================================================
//
// Chercher le paragraphe situé sous le nom du site.
//
// SI BIBLIOTHÈQUE :
//
// <p>Gérez votre collection de livres simplement.</p>
//
// SI MAGASIN :
//
// <p>Découvrez et gérez vos produits.</p>
//
// SI ÉCOLE :
//
// <p>Gérez les informations des étudiants.</p>
//
// SI AGENCE DE VOYAGE :
//
// <p>Découvrez et réservez vos prochains voyages.</p>
//
// Je modifie uniquement le texte.
//
// Conserver les classes Tailwind existantes.
//
// ==================================================
// 6. ADAPTER LES LIENS DE NAVIGATION
// ==================================================
//
// Regarder les routes dans la partie 4 de l'énoncé.
//
// SI LE PROF DEMANDE UNE PAGE D'ACCUEIL :
//
// <Link href="/">Accueil</Link>
//
// SI LE PROF DEMANDE UNE LISTE DE PRODUITS :
//
// <Link href="/products">Produits</Link>
//
// SI LE PROF DEMANDE UNE LISTE D'ÉTUDIANTS :
//
// <Link href="/students">Étudiants</Link>
//
// SI LE PROF DEMANDE UNE LISTE DE COMMANDES :
//
// <Link href="/orders">Commandes</Link>
//
// SI LE PROF DEMANDE UNE LISTE DE RÉSERVATIONS :
//
// <Link href="/reservations">Réservations</Link>
//
// ATTENTION :
//
// Chaque lien doit correspondre à une page existante.
//
// href="/"         --> app/page.tsx
// href="/products" --> app/products/page.tsx
// href="/students" --> app/students/page.tsx
//
// Supprimer les anciens liens de MonVoyage
// qui ne correspondent plus au nouveau sujet.
//
// ==================================================
// 7. SI LE PROF DEMANDE UN LIEN D'AJOUT
// ==================================================
//
// SI BIBLIOTHÈQUE :
//
// <Link href="/books/new">Ajouter un livre</Link>
//
// SI MAGASIN :
//
// <Link href="/products/new">Ajouter un produit</Link>
//
// SI ÉCOLE :
//
// <Link href="/students/new">Ajouter un étudiant</Link>
//
// SI AGENCE DE VOYAGE :
//
// <Link href="/voyages/new">Ajouter un voyage</Link>
//
// Je modifie deux choses :
//
// 1. href --> L'adresse de la page.
// 2. Le texte affiché.
//
// ==================================================
// 8. MODIFIER LE COPYRIGHT
// ==================================================
//
// Chercher cette ligne en bas du fichier :
//
// © {new Date().getFullYear()} Ma Bibliothèque
// — Projet TechnoWeb ECAM
//
// SI LE PROF DEMANDE UN MAGASIN :
//
// © {new Date().getFullYear()} MonMagasin
// — Projet TechnoWeb ECAM
//
// SI LE PROF DEMANDE UNE ÉCOLE :
//
// © {new Date().getFullYear()} MonÉcole
// — Projet TechnoWeb ECAM
//
// EXPLICATION :
//
// new Date().getFullYear()
//
// --> Récupère automatiquement l'année actuelle.
//
// Exemple :
//
// © 2026 Ma Bibliothèque — Projet TechnoWeb ECAM
//
// Ne pas remplacer cette fonction par une année fixe.
//
// ==================================================
// 9. SI AUCUNE AUTHENTIFICATION N'EST DEMANDÉE
// ==================================================
//
// Si l'ancien Footer contient une authentification :
//
// A. Supprimer l'import de getCurrentUser.
//
// B. Supprimer cette ligne :
//
// const user = await getCurrentUser()
//
// C. Supprimer les conditions liées à user.
//
// D. Supprimer les anciens liens inutiles :
//
// Connexion
// Inscription
// Mes réservations
//
// E. Si aucun await ne reste,
// supprimer async devant Footer.
//
// AVANT :
//
// export default async function Footer()
//
// APRÈS :
//
// export default function Footer()
//
// Si Footer ne contient déjà aucune authentification,
// je ne dois rien faire dans cette partie.
//
// ==================================================
// 10. SI UNE AUTHENTIFICATION EST DEMANDÉE
// ==================================================
//
// Je peux conserver les liens correspondants.
//
// <Link href="/login">Connexion</Link>
//
// <Link href="/register">Inscription</Link>
//
// Si le professeur demande des liens visibles
// uniquement pour les utilisateurs connectés :
//
// {user && (
//   <Link href="/reservations">Mes réservations</Link>
// )}
//
// Dans ce cas, conserver getCurrentUser()
// et async devant Footer.
//
// Adapter également les contrôles d'accès
// dans les pages et les Server Actions.
//
// ==================================================
// 11. SI LE PROF DEMANDE UNE AUTRE COULEUR
// ==================================================
//
// Modifier className dans la balise footer.
//
// BLEU FONCÉ :
//
// <footer className="mt-12 bg-[#05203c] text-white">
//
// NOIR :
//
// <footer className="mt-12 bg-black text-white">
//
// BLANC :
//
// <footer className="mt-12 bg-white text-black">
//
// VERT :
//
// <footer className="mt-12 bg-green-700 text-white">
//
// ROUGE :
//
// <footer className="mt-12 bg-red-700 text-white">
//
// EXPLICATION :
//
// bg-   --> Couleur de fond.
// text- --> Couleur du texte.
// mt-12 --> Espacement au-dessus du Footer.
//
// Si le fond devient blanc, adapter aussi
// les anciens textes gris clair et les bordures
// pour qu'ils restent bien visibles.
//
// ==================================================
// 12. SI LE PROF DEMANDE DE MODIFIER LE DESIGN
// ==================================================
//
// POUR MODIFIER LE NOMBRE DE COLONNES :
//
// className="grid gap-8 md:grid-cols-2"
//
// --> Deux colonnes sur écran moyen.
//
// className="grid gap-8 md:grid-cols-3"
//
// --> Trois colonnes sur écran moyen.
//
// POUR MODIFIER L'ESPACEMENT :
//
// gap-4 --> Espacement moyen.
// gap-8 --> Espacement plus important.
//
// POUR MODIFIER LA TAILLE DU TITRE :
//
// text-lg
// text-xl
// text-2xl
//
// POUR CENTRER LE TEXTE :
//
// text-center
//
// POUR AJOUTER UNE LIGNE DE SÉPARATION :
//
// border-t border-gray-600
//
// ==================================================
// 13. COMMENT AFFICHER FOOTER SUR TOUTES LES PAGES ?
// ==================================================
//
// Aller dans app/layout.tsx.
//
// Vérifier que Footer est importé :
//
// import Footer from "@/components/Footer"
//
// Vérifier que Footer est utilisé :
//
// <body>
//   <Header />
//   <main>{children}</main>
//   <Footer />
// </body>
//
// Grâce à layout.tsx, Footer apparaît
// automatiquement sur toutes les pages.
//
// Ne pas ajouter Footer manuellement
// dans chaque fichier page.tsx.
//
// ==================================================
// 14. CE QUE JE NE DOIS PAS CHANGER
// ==================================================
//
// Conserver :
//
// import Link from "next/link"
//
// La balise <footer>.
//
// La balise <nav> pour les liens de navigation.
//
// Les composants Link.
//
// Les classes Tailwind existantes.
//
// new Date().getFullYear()
//
// Ne pas ajouter "use client".
//
// Ne pas utiliser onClick pour naviguer.
//
// Ne pas mettre h1 dans Footer.
//
// ==================================================
// RÉSUMÉ RAPIDE — QUOI FAIRE À L'EXAMEN ?
// ==================================================
//
// 1. Ouvrir components/Footer.tsx.
//
// 2. Modifier le nom du site.
//
// 3. Modifier la description.
//
// 4. Regarder les routes demandées dans l'énoncé.
//
// 5. Supprimer les anciens liens inutiles.
//
// 6. Ajouter les nouveaux liens.
//
// 7. Modifier le nom dans le copyright.
//
// 8. Supprimer l'authentification si non demandée.
//
// 9. Adapter les couleurs si nécessaire.
//
// 10. Vérifier que Footer est utilisé dans layout.tsx.
//
// 11. Enregistrer avec CTRL + S.
//
// ==================================================
// EXEMPLE : SI LE PROF DEMANDE UN MAGASIN
// ==================================================
//
// MonVoyage          --> MonMagasin
// /voyages           --> /products
// /voyages/new       --> /products/new
// Ajouter un voyage  --> Ajouter un produit
//
// Description :
//
// Découvrez et gérez vos produits.
//
// Copyright :
//
// © {new Date().getFullYear()} MonMagasin
// — Projet TechnoWeb ECAM
//
// Le reste de la structure peut rester identique.
//
// ==================================================
// CE QU'IL FAUT RETENIR ABSOLUMENT
// ==================================================
//
// Header.tsx --> Haut du site.
//
// Footer.tsx --> Bas du site.
//
// layout.tsx --> Structure commune du site.
//
// page.tsx   --> Contenu de chaque page.
//
// ==================================================

// ==================================================
// ÉTAPE 11 — STRUCTURE GÉNÉRALE : layout.tsx
// ==================================================
//
// À QUOI SERT CE FICHIER ?
//
// 1. Définir le titre dans l'onglet du navigateur.
// 2. Définir la description du site.
// 3. Afficher le Header sur toutes les pages.
// 4. Afficher le contenu de chaque page.
// 5. Afficher le Footer sur toutes les pages.
// 6. Définir les couleurs générales du site.
//
// ==================================================
// 1. OÙ ALLER DANS VS CODE ?
// ==================================================
//
// VS Code > app > layout.tsx
//
// Si le fichier n'existe pas :
//
// Clic droit sur app > New File > layout.tsx.
//
// Ne jamais renommer ce fichier selon le sujet.
//
// layout.tsx reste layout.tsx.
//
// ==================================================
// 2. QUELLES PARTIES DE L'ÉNONCÉ LIRE ?
// ==================================================
//
// Partie 2 : Contexte.
// --> Pour connaître le nom et le sujet du site.
//
// Partie 4 : Pages à réaliser.
// --> Pour connaître la structure générale.
//
// Partie 5 : Contraintes techniques.
// --> Pour respecter le HTML et le design demandé.
//
// ==================================================
// 3. EXEMPLE COMPLET POUR UNE BIBLIOTHÈQUE
// ==================================================
//
// import type { Metadata } from "next"
// import "./globals.css"
// import Header from "@/components/Header"
// import Footer from "@/components/Footer"
//
// export const metadata: Metadata = {
//   title: "Ma Bibliothèque",
//   description: "Gérez votre collection de livres simplement.",
// }
//
// export default function RootLayout({
//   children,
// }: Readonly<{
//   children: React.ReactNode
// }>) {
//   return (
//     <html lang="fr">
//
//       <body className="flex min-h-screen flex-col bg-[#f5f7fa] font-sans text-[#05203c] antialiased">
//
//         <Header />
//
//         <main className="flex-1">{children}</main>
//
//         <Footer />
//
//       </body>
//
//     </html>
//   )
// }
//
// ==================================================
// 4. SI LE PROF DEMANDE UN AUTRE NOM DE SITE
// ==================================================
//
// Chercher title dans metadata.
//
// SI BIBLIOTHÈQUE :
//
// title: "Ma Bibliothèque",
//
// SI MAGASIN :
//
// title: "MonMagasin",
//
// SI ÉCOLE :
//
// title: "MonÉcole",
//
// SI AGENCE DE VOYAGE :
//
// title: "MonVoyage",
//
// ATTENTION :
//
// title correspond au titre affiché
// dans l'onglet du navigateur.
//
// Pour changer le nom affiché dans le menu,
// aller également dans components/Header.tsx.
//
// Pour changer le nom en bas du site,
// aller également dans components/Footer.tsx.
//
// ==================================================
// 5. MODIFIER LA DESCRIPTION DU SITE
// ==================================================
//
// Chercher description dans metadata.
//
// SI BIBLIOTHÈQUE :
//
// description: "Gérez votre collection de livres.",
//
// SI MAGASIN :
//
// description: "Gérez votre catalogue de produits.",
//
// SI ÉCOLE :
//
// description: "Gérez les informations des étudiants.",
//
// SI AGENCE DE VOYAGE :
//
// description: "Découvrez et réservez vos voyages.",
//
// Cette description fait partie des métadonnées
// du site, notamment utilisées par les moteurs
// de recherche.
//
// Elle ne s'affiche pas directement dans la page.
//
// ==================================================
// 6. SI LE PROF DEMANDE UNE LANGUE PARTICULIÈRE
// ==================================================
//
// SITE EN FRANÇAIS :
//
// <html lang="fr">
//
// SITE EN ANGLAIS :
//
// <html lang="en">
//
// SITE EN NÉERLANDAIS :
//
// <html lang="nl">
//
// SITE EN ALLEMAND :
//
// <html lang="de">
//
// ATTENTION :
//
// Modifier lang ne traduit pas automatiquement
// les textes du site.
//
// Il faut également traduire les textes
// dans les pages et les composants.
//
// ==================================================
// 7. COMMENT AFFICHER LE HEADER ?
// ==================================================
//
// A. Importer le composant :
//
// import Header from "@/components/Header"
//
// B. Ajouter le composant dans body :
//
// <Header />
//
// Le Header apparaîtra automatiquement
// sur toutes les pages du site.
//
// Si je souhaite modifier le nom, les liens
// ou les couleurs du Header :
//
// Aller dans components/Header.tsx.
//
// Ne pas recréer le Header dans layout.tsx.
//
// ==================================================
// 8. COMMENT AFFICHER LE FOOTER ?
// ==================================================
//
// A. Importer le composant :
//
// import Footer from "@/components/Footer"
//
// B. Ajouter le composant après main :
//
// <Footer />
//
// Le Footer apparaîtra automatiquement
// en bas de toutes les pages.
//
// Si je souhaite modifier la description,
// les liens ou le copyright :
//
// Aller dans components/Footer.tsx.
//
// Ne pas recréer le Footer dans layout.tsx.
//
// ==================================================
// 9. À QUOI SERT CHILDREN ?
// ==================================================
//
// Je conserve cette partie :
//
// export default function RootLayout({
//   children,
// }: Readonly<{
//   children: React.ReactNode
// }>)
//
// Et cette ligne :
//
// <main className="flex-1">{children}</main>
//
// children représente le contenu
// de la page actuellement ouverte.
//
// EXEMPLE A :
//
// Si j'ouvre "/" :
//
// children affiche app/page.tsx.
//
// EXEMPLE B :
//
// Si j'ouvre "/books/new" :
//
// children affiche app/books/new/page.tsx.
//
// EXEMPLE C :
//
// Si j'ouvre "/books/5" :
//
// children affiche app/books/[id]/page.tsx.
//
// EXEMPLE D :
//
// Si j'ouvre "/books/5/edit" :
//
// children affiche app/books/[id]/edit/page.tsx.
//
// --------------------------------------------------
//
// ATTENTION :
//
// Même si le professeur change le sujet,
// je ne modifie pas children.
//
// Ne pas remplacer children par book,
// product, student ou trip.
//
// Next.js place automatiquement le contenu
// de la page demandée à cet endroit.
//
// ==================================================
// 10. SI LE PROF DEMANDE UNE AUTRE COULEUR DE FOND
// ==================================================
//
// Chercher className dans la balise body.
//
// Actuellement :
//
// bg-[#f5f7fa]
//
// correspond à un fond gris très clair.
//
// SI LE PROF DEMANDE UN FOND BLANC :
//
// bg-white
//
// SI LE PROF DEMANDE UN FOND NOIR :
//
// bg-black
//
// SI LE PROF DEMANDE UN FOND BLEU CLAIR :
//
// bg-blue-50
//
// SI LE PROF DEMANDE UN FOND VERT CLAIR :
//
// bg-green-50
//
// --------------------------------------------------
//
// EXEMPLE AVEC UN FOND BLANC :
//
// <body className="flex min-h-screen flex-col bg-white font-sans text-black antialiased">
//
// Je conserve les autres classes
// et je modifie uniquement la couleur souhaitée.
//
// ==================================================
// 11. SI LE PROF DEMANDE UNE AUTRE COULEUR DE TEXTE
// ==================================================
//
// Modifier la classe text- dans body.
//
// BLEU FONCÉ :
//
// text-[#05203c]
//
// NOIR :
//
// text-black
//
// BLANC :
//
// text-white
//
// GRIS FONCÉ :
//
// text-gray-800
//
// ATTENTION :
//
// Cette couleur est la couleur générale du texte.
//
// Si un composant possède sa propre couleur,
// il faut également modifier ce composant.
//
// ==================================================
// 12. COMMENT GARDER LE FOOTER EN BAS DU SITE ?
// ==================================================
//
// Dans body, conserver :
//
// flex min-h-screen flex-col
//
// Dans main, conserver :
//
// flex-1
//
// EXPLICATION :
//
// flex
// --> Active la disposition Flexbox.
//
// min-h-screen
// --> Le site occupe au minimum la hauteur de l'écran.
//
// flex-col
// --> Place les éléments verticalement.
//
// flex-1
// --> Le contenu principal prend la place disponible.
//
// Grâce à ces classes, le Footer reste en bas
// lorsque la page contient peu d'informations.
//
// ==================================================
// 13. À QUOI SERVENT LES AUTRES CLASSES TAILWIND ?
// ==================================================
//
// font-sans
// --> Utilise une police sans empattement.
//
// antialiased
// --> Améliore le rendu des caractères.
//
// bg-[#f5f7fa]
// --> Définit la couleur de fond.
//
// text-[#05203c]
// --> Définit la couleur générale du texte.
//
// Je peux conserver ces classes
// si aucun design particulier n'est demandé.
//
// ==================================================
// 14. VÉRIFIER LE FICHIER GLOBALS.CSS
// ==================================================
//
// Aller dans app/globals.css.
//
// Conserver l'import de Tailwind :
//
// @import "tailwindcss";
//
// Dans layout.tsx, conserver également :
//
// import "./globals.css"
//
// Cela permet d'utiliser les classes Tailwind
// dans toutes les pages du site.
//
// Si le professeur impose uniquement Tailwind,
// supprimer les anciennes classes CSS personnalisées
// qui ne respectent pas les consignes.
//
// ==================================================
// 15. CE QUE JE NE DOIS PAS CHANGER
// ==================================================
//
// Conserver :
//
// import type { Metadata } from "next"
//
// import "./globals.css"
//
// La fonction RootLayout.
//
// children: React.ReactNode
//
// Les balises <html>, <body> et <main>.
//
// <Header />
//
// <main className="flex-1">{children}</main>
//
// <Footer />
//
// Les classes permettant de garder le Footer en bas.
//
// --------------------------------------------------
//
// Ne pas mettre les champs de la base de données ici.
//
// Ne pas ajouter db.select() pour afficher les livres.
//
// Ne pas ajouter les formulaires CRUD ici.
//
// Ne pas ajouter "use client".
//
// Ne pas ajouter un h1 commun à toutes les pages.
//
// Chaque page possède son propre contenu.
//
// ==================================================
// RÉSUMÉ RAPIDE — QUOI FAIRE À L'EXAMEN ?
// ==================================================
//
// 1. Ouvrir app/layout.tsx.
//
// 2. Modifier title selon le nom du site.
//
// 3. Modifier description selon le sujet.
//
// 4. Adapter la langue si nécessaire.
//
// 5. Adapter la couleur de fond si nécessaire.
//
// 6. Adapter la couleur du texte si nécessaire.
//
// 7. Vérifier les imports Header et Footer.
//
// 8. Conserver children sans modification.
//
// 9. Vérifier app/globals.css.
//
// 10. Enregistrer avec CTRL + S.
//
// ==================================================
// EXEMPLE : SI LE PROF DEMANDE UN MAGASIN
// ==================================================
//
// AVANT :
//
// export const metadata: Metadata = {
//   title: "MonVoyage",
//   description: "Découvrez nos voyages.",
// }
//
// APRÈS :
//
// export const metadata: Metadata = {
//   title: "MonMagasin",
//   description: "Gérez votre catalogue de produits.",
// }
//
// Si le site reste en français
// et que je conserve le même design,
// je ne dois rien changer d'autre dans layout.tsx.
//
// ==================================================
// CE QU'IL FAUT RETENIR ABSOLUMENT
// ==================================================
//
// Header.tsx  --> Haut du site.
//
// Footer.tsx  --> Bas du site.
//
// layout.tsx  --> Structure générale du site.
//
// globals.css --> Styles globaux et Tailwind.
//
// page.tsx    --> Contenu spécifique d'une page.
//
// children    --> Contenu de la page actuellement ouverte.
//
// ==================================================

// ==================================================
// ÉTAPE 12 — NETTOYER LES ANCIENS FICHIERS
// ==================================================
//
// OBJECTIF :
//
// Supprimer les anciennes fonctionnalités de MonVoyage
// qui ne sont pas demandées dans le nouveau sujet.
//
// ==================================================
// 1. VÉRIFIER QUE JE SUIS DANS LE BON PROJET
// ==================================================
//
// Ouvrir le terminal PowerShell dans VS Code.
//
// Écrire :
//
// Get-Location
//
// Pour notre exercice, je dois obtenir :
//
// C:\Users\sabri\technoweb-bibliotheque
//
// ATTENTION :
//
// Ne pas supprimer les fichiers du projet original
// technoweb-examen ou technoweb-blog.
//
// ==================================================
// 2. VÉRIFIER GLOBALS.CSS
// ==================================================
//
// Aller dans app/globals.css.
//
// Si le professeur impose uniquement Tailwind,
// conserver simplement :
//
// @import "tailwindcss";
//
// Supprimer les anciennes classes CSS personnalisées
// si elles ne sont plus nécessaires.
//
// ==================================================
// 3. NETTOYER LE DOSSIER APP
// ==================================================
//
// Regarder les fonctionnalités demandées dans l'énoncé.
//
// SI AUCUNE CONNEXION N'EST DEMANDÉE :
//
// Remove-Item -Recurse -Force .\app\login
//
// SI AUCUNE INSCRIPTION N'EST DEMANDÉE :
//
// Remove-Item -Recurse -Force .\app\register
//
// SI AUCUNE RÉSERVATION N'EST DEMANDÉE :
//
// Remove-Item -Recurse -Force .\app\reservations
//
// Ces commandes suppriment les dossiers.
//
// Les exécuter uniquement si les dossiers existent
// et si les fonctionnalités ne sont pas demandées.
//
// ==================================================
// 4. NETTOYER LE DOSSIER COMPONENTS
// ==================================================
//
// SI AUCUNE GESTION DES VOYAGEURS N'EST DEMANDÉE :
//
// Remove-Item .\components\GuestFields.tsx
// Remove-Item .\components\GuestSummary.tsx
//
// SI AUCUNE BANNIÈRE D'ACCUEIL N'EST UTILISÉE :
//
// Remove-Item .\components\Hero.tsx
//
// SI AUCUNE RECHERCHE N'EST DEMANDÉE :
//
// Remove-Item .\components\SearchBar.tsx
//
// SI TRIPERROR N'EST PLUS UTILISÉ :
//
// Remove-Item .\components\TripError.tsx
//
// --------------------------------------------------
//
// LES COMPOSANTS À CONSERVER POUR UNE BIBLIOTHÈQUE :
//
// Header.tsx
// Footer.tsx
// Button.tsx
// BookCard.tsx
// BookForm.tsx
//
// ATTENTION :
//
// Avant de supprimer un composant,
// vérifier qu'il n'est plus importé ailleurs.
//
// ==================================================
// 5. NETTOYER LE DOSSIER LIB
// ==================================================
//
// SI AUCUNE AUTHENTIFICATION N'EST DEMANDÉE :
//
// Remove-Item .\lib\auth.ts
// Remove-Item .\lib\session.ts
//
// SI AUCUNE RECHERCHE N'EST DEMANDÉE :
//
// Remove-Item .\lib\search.ts
//
// SI LE SUJET NE CONCERNE PLUS LES VOYAGES
// ET QUE LES FONCTIONS NE SONT PLUS UTILISÉES :
//
// Remove-Item .\lib\travel.ts
//
// Ne pas supprimer automatiquement tout le dossier lib.
//
// Certaines fonctions peuvent encore être utiles.
//
// ==================================================
// 6. VÉRIFIER LES ANCIENNES RÉFÉRENCES
// ==================================================
//
// Dans VS Code, faire CTRL + SHIFT + F.
//
// Rechercher les anciens noms :
//
// MonVoyage
// tripsTable
// TripCard
// TripForm
// usersTable
// sessionsTable
// reservationsTable
// getCurrentUser
// requireUser
// /voyages
// voyage_db
//
// Si un ancien nom apparaît dans un fichier actif,
// vérifier s'il doit être supprimé ou remplacé.
//
// Exemple :
//
// tripsTable --> booksTable
// MonVoyage  --> Ma Bibliothèque
// voyage_db  --> bibliotheque_db
//
// ==================================================
// 7. QUELS FICHIERS NE PAS SUPPRIMER ?
// ==================================================
//
// Conserver :
//
// app/layout.tsx
// app/globals.css
// app/api/health/route.ts
//
// db/index.ts
// db/schema.ts
//
// Dockerfile
// docker-compose.yaml
// docker-compose.prod.yaml
// docker-compose.test.yaml
// docker-entrypoint.sh
//
// drizzle.config.ts
// package.json
// package-lock.json
// tsconfig.json
// next.config.ts
//
// .gitignore
// .dockerignore
// .github
// scripts
// drizzle
//
// Ces fichiers servent au fonctionnement,
// à la base de données ou au déploiement.
//
// Certains devront être adaptés au nouveau sujet.
//
// ==================================================
// 8. VÉRIFIER TYPESCRIPT
// ==================================================
//
// Dans le terminal PowerShell :
//
// npx tsc --noEmit
//
// Si aucune erreur ne s'affiche :
// La vérification TypeScript est réussie.
//
// SI UNE ERREUR "Cannot find module" APPARAÎT :
//
// Un fichier supprimé est probablement encore importé.
//
// Aller dans le fichier indiqué par l'erreur
// et supprimer ou adapter l'ancien import.
//
// SI L'ERREUR PROVIENT DU CACHE .next :
//
// Arrêter le serveur avec CTRL + C.
//
// Remove-Item -Recurse -Force .\.next
//
// npx next typegen
//
// npx tsc --noEmit
//
// Supprimer .next uniquement s'il existe.
//
// ==================================================
// 9. VÉRIFIER LA QUALITÉ DU CODE
// ==================================================
//
// npm run lint
//
// Corriger les éventuelles erreurs.
//
// ==================================================
// RÉSUMÉ RAPIDE
// ==================================================
//
// 1. Vérifier le dossier avec Get-Location.
//
// 2. Regarder les fonctionnalités demandées.
//
// 3. Supprimer uniquement les fichiers inutilisés.
//
// 4. Rechercher les anciens noms avec CTRL + SHIFT + F.
//
// 5. Vérifier TypeScript avec npx tsc --noEmit.
//
// 6. Vérifier le code avec npm run lint.
//
// ==================================================

// ==================================================
// ÉTAPE 13 — CONFIGURATION DOCKER : docker-compose.yaml
// ==================================================
//
// À QUOI SERT CE FICHIER ?
//
// Il permet de démarrer trois services :
//
// db      --> Base de données PostgreSQL.
// app     --> Application Next.js.
// adminer --> Interface pour consulter PostgreSQL.
//
// ==================================================
// 1. OÙ ALLER DANS VS CODE ?
// ==================================================
//
// Ouvrir docker-compose.yaml.
//
// Ce fichier se trouve à la racine du projet.
//
// ATTENTION :
//
// Dans un véritable fichier YAML,
// les commentaires commencent par # et non par //.
//
// Les // ci-dessous servent uniquement à conserver
// cet exemple dans mes notes TypeScript.
//
// ==================================================
// 2. EXEMPLE COMPLET POUR UNE BIBLIOTHÈQUE
// ==================================================
//
// services:
//   db:
//     image: postgres:18
//     restart: always
//     environment:
//       POSTGRES_USER: postgres
//       POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
//       POSTGRES_DB: bibliotheque_db
//     ports:
//       - "127.0.0.1:5434:5432"
//     volumes:
//       - bibliotheque_data:/var/lib/postgresql
//     healthcheck:
//       test: ["CMD-SHELL", "pg_isready -U postgres -d bibliotheque_db"]
//       interval: 5s
//       timeout: 5s
//       retries: 10
//
//   app:
//     build:
//       context: .
//       dockerfile: Dockerfile
//     restart: unless-stopped
//     environment:
//       NODE_ENV: production
//       DATABASE_URL: postgresql://postgres:${POSTGRES_PASSWORD}@db:5432/bibliotheque_db
//       HOSTNAME: "0.0.0.0"
//       PORT: "3000"
//     ports:
//       - "127.0.0.1:3003:3000"
//     depends_on:
//       db:
//         condition: service_healthy
//
//   adminer:
//     image: adminer
//     restart: always
//     ports:
//       - "127.0.0.1:8082:8080"
//     depends_on:
//       db:
//         condition: service_healthy
//
// volumes:
//   bibliotheque_data:
//
// ==================================================
// 3. MODIFIER LE NOM DE LA BASE DE DONNÉES
// ==================================================
//
// Le nom de la base apparaît à trois endroits.
//
// A. Dans environment du service db :
//
// POSTGRES_DB: bibliotheque_db
//
// B. Dans healthcheck :
//
// pg_isready -U postgres -d bibliotheque_db
//
// C. Dans DATABASE_URL du service app :
//
// DATABASE_URL: postgresql://postgres:${POSTGRES_PASSWORD}@db:5432/bibliotheque_db
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UNE BIBLIOTHÈQUE :
//
// voyage_db --> bibliotheque_db
//
// SI LE PROF DEMANDE UN MAGASIN :
//
// voyage_db --> magasin_db
//
// SI LE PROF DEMANDE UNE ÉCOLE :
//
// voyage_db --> ecole_db
//
// Le nom doit être identique aux trois endroits.
//
// Il faudra aussi adapter DATABASE_URL dans .env.
//
// ==================================================
// 4. MODIFIER LE NOM DU VOLUME
// ==================================================
//
// À QUOI SERT UN VOLUME ?
//
// Il permet de conserver les données PostgreSQL
// même lorsque le conteneur est arrêté.
//
// Pour une bibliothèque :
//
// bibliotheque_data
//
// Pour un magasin :
//
// magasin_data
//
// Pour une école :
//
// ecole_data
//
// Le nom apparaît à deux endroits.
//
// A. Dans le service db :
//
// volumes:
//   - bibliotheque_data:/var/lib/postgresql
//
// B. Tout en bas du fichier :
//
// volumes:
//   bibliotheque_data:
//
// Les deux noms doivent être identiques.
//
// Conserver /var/lib/postgresql avec postgres:18.
//
// ==================================================
// 5. MODIFIER LE PORT DE POSTGRESQL
// ==================================================
//
// Dans le service db :
//
// ports:
//   - "127.0.0.1:5434:5432"
//
// EXPLICATION :
//
// 127.0.0.1 --> Accessible uniquement localement.
//
// 5434 --> Port utilisé sur mon ordinateur.
//
// 5432 --> Port PostgreSQL dans le conteneur.
//
// Si le port 5434 est déjà utilisé,
// je peux choisir un autre port libre.
//
// Exemple :
//
// "127.0.0.1:5435:5432"
//
// Je modifie uniquement le port de gauche.
//
// Le port interne PostgreSQL reste 5432.
//
// ATTENTION :
//
// Ne pas exposer PostgreSQL sur 0.0.0.0.
//
// ==================================================
// 6. MODIFIER LE PORT DU SITE
// ==================================================
//
// Dans le service app :
//
// ports:
//   - "127.0.0.1:3003:3000"
//
// EXPLICATION :
//
// 3003 --> Port utilisé sur mon ordinateur.
//
// 3000 --> Port Next.js dans le conteneur.
//
// Pour ouvrir le site :
//
// http://localhost:3003
//
// Si le port 3003 est déjà utilisé :
//
// "127.0.0.1:3004:3000"
//
// Le site sera alors accessible sur :
//
// http://localhost:3004
//
// Ne pas modifier le port interne 3000
// ni PORT: "3000" sans raison.
//
// ==================================================
// 7. MODIFIER LE PORT D'ADMINER
// ==================================================
//
// Dans le service adminer :
//
// ports:
//   - "127.0.0.1:8082:8080"
//
// EXPLICATION :
//
// 8082 --> Port utilisé sur mon ordinateur.
//
// 8080 --> Port Adminer dans le conteneur.
//
// Pour ouvrir Adminer :
//
// http://localhost:8082
//
// Si le port 8082 est déjà utilisé :
//
// "127.0.0.1:8083:8080"
//
// Ne modifier que le port de gauche.
//
// ==================================================
// 8. QUELS PORTS UTILISER POUR CHAQUE PROJET ?
// ==================================================
//
// MONBLOG :
//
// Application : 3000 (configuration habituelle)
// PostgreSQL  : 5432
// Adminer     : 8080
//
// MONVOYAGE / TECHNOWEB-EXAMEN :
//
// Application : 3002
// PostgreSQL  : 5433
// Adminer     : 8081
//
// MA BIBLIOTHÈQUE :
//
// Application : 3003
// PostgreSQL  : 5434
// Adminer     : 8082
//
// NOUVEAU PROJET MAGASIN (EXEMPLE) :
//
// Application : 3004
// PostgreSQL  : 5435
// Adminer     : 8083
//
// Ces ports sont des exemples de configuration.
//
// Vérifier les ports réellement utilisés avec :
//
// docker ps
//
// ==================================================
// 9. COMPRENDRE DATABASE_URL
// ==================================================
//
// Dans docker-compose.yaml :
//
// DATABASE_URL: postgresql://postgres:${POSTGRES_PASSWORD}@db:5432/bibliotheque_db
//
// EXPLICATION :
//
// postgres --> Utilisateur PostgreSQL.
//
// ${POSTGRES_PASSWORD} --> Mot de passe venant de .env.
//
// db --> Nom du service PostgreSQL dans Docker.
//
// 5432 --> Port interne PostgreSQL.
//
// bibliotheque_db --> Nom de la base de données.
//
// --------------------------------------------------
//
// ATTENTION :
//
// Dans Docker Compose, l'application communique
// avec PostgreSQL via db:5432.
//
// Depuis VS Code sur mon ordinateur,
// les commandes Drizzle utilisent localhost:5434.
//
// Ce ne sont pas les mêmes adresses.
//
// ==================================================
// 10. COMPRENDRE POSTGRES_PASSWORD
// ==================================================
//
// Dans docker-compose.yaml, conserver :
//
// POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
//
// Ne jamais écrire directement le vrai mot de passe
// dans docker-compose.yaml.
//
// Le mot de passe sera défini dans .env.
//
// Le fichier .env ne doit jamais être envoyé
// sur GitHub.
//
// ==================================================
// 11. À QUOI SERT HEALTHCHECK ?
// ==================================================
//
// healthcheck:
//   test: ["CMD-SHELL", "pg_isready -U postgres -d bibliotheque_db"]
//   interval: 5s
//   timeout: 5s
//   retries: 10
//
// Ce code vérifie que PostgreSQL est prêt.
//
// Dans app, conserver :
//
// depends_on:
//   db:
//     condition: service_healthy
//
// Cela permet d'attendre que PostgreSQL fonctionne
// avant de démarrer l'application.
//
// ==================================================
// 12. CE QUE JE NE DOIS PAS CHANGER
// ==================================================
//
// Conserver généralement :
//
// image: postgres:18
//
// image: adminer
//
// build:
//   context: .
//   dockerfile: Dockerfile
//
// NODE_ENV: production
//
// HOSTNAME: "0.0.0.0"
//
// PORT: "3000"
//
// Le port interne PostgreSQL 5432.
//
// Le port interne Next.js 3000.
//
// Le port interne Adminer 8080.
//
// Le principe de healthcheck.
//
// Le principe de depends_on.
//
// ==================================================
// 13. VÉRIFIER LE FICHIER DOCKER COMPOSE
// ==================================================
//
// Enregistrer avec CTRL + S.
//
// Après avoir configuré le fichier .env,
// vérifier la syntaxe Docker Compose avec :
//
// docker compose config --quiet
//
// Si aucune erreur ne s'affiche,
// la configuration est valide.
//
// ATTENTION :
//
// Cela ne signifie pas encore que l'application
// fonctionne correctement.
//
// Il faudra ensuite démarrer les services,
// effectuer les migrations et tester le site.
//
// ==================================================
// RÉSUMÉ RAPIDE — QUOI FAIRE ?
// ==================================================
//
// 1. Ouvrir docker-compose.yaml.
//
// 2. Remplacer voyage_db par le nouveau nom.
//
// 3. Remplacer voyage_data par le nouveau volume.
//
// 4. Choisir un port PostgreSQL libre.
//
// 5. Choisir un port Next.js libre.
//
// 6. Choisir un port Adminer libre.
//
// 7. Conserver ${POSTGRES_PASSWORD}.
//
// 8. Vérifier que les noms sont cohérents.
//
// 9. Enregistrer avec CTRL + S.
//
// 10. Passer à la configuration du fichier .env.
//
// ==================================================
// EXEMPLE : SI LE PROF DEMANDE UN MAGASIN
// ==================================================
//
// voyage_db   --> magasin_db
// voyage_data --> magasin_data
//
// PostgreSQL : "127.0.0.1:5435:5432"
//
// Application : "127.0.0.1:3004:3000"
//
// Adminer : "127.0.0.1:8083:8080"
//
// DATABASE_URL: postgresql://postgres:${POSTGRES_PASSWORD}@db:5432/magasin_db
//
// Le reste peut généralement rester identique.
//
// ==================================================

// ==================================================
// ÉTAPE 13 — ADAPTER DOCKER ET LA BASE DE DONNÉES
// ==================================================
//
// OBJECTIF :
//
// Adapter la configuration de MonVoyage
// au nouveau sujet sans recréer Docker de zéro.
//
// ==================================================
// 1. QUELS FICHIERS DOIS-JE MODIFIER ?
// ==================================================
//
// À la racine du projet :
//
// docker-compose.yaml --> Configuration des conteneurs.
// .env.example        --> Exemple de configuration.
// .env                --> Configuration réelle et secrète.
//
// Les fichiers suivants peuvent généralement rester
// identiques :
//
// db/index.ts
// drizzle.config.ts
// Dockerfile
//
// ==================================================
// 2. OUVRIR DOCKER-COMPOSE.YAML
// ==================================================
//
// Ce fichier contient trois services :
//
// db      --> Base de données PostgreSQL.
// app     --> Application Next.js.
// adminer --> Interface pour consulter PostgreSQL.
//
// Si le professeur change le sujet,
// je dois principalement modifier :
//
// A. Le nom de la base de données.
// B. Le nom du volume.
// C. Les ports externes si nécessaire.
//
// ==================================================
// 3. MODIFIER LE NOM DE LA BASE DE DONNÉES
// ==================================================
//
// Selon le sujet du professeur :
//
// MonVoyage       --> voyage_db
// Ma Bibliothèque --> bibliotheque_db
// MonMagasin      --> magasin_db
// MonÉcole        --> ecole_db
//
// Le nom de la base apparaît à TROIS endroits
// dans docker-compose.yaml.
//
// --------------------------------------------------
//
// ENDROIT 1 : Dans environment du service db.
//
// POSTGRES_DB: bibliotheque_db
//
// --------------------------------------------------
//
// ENDROIT 2 : Dans healthcheck.
//
// test: ["CMD-SHELL", "pg_isready -U postgres -d bibliotheque_db"]
//
// --------------------------------------------------
//
// ENDROIT 3 : Dans environment du service app.
//
// DATABASE_URL: postgresql://postgres:${POSTGRES_PASSWORD}@db:5432/bibliotheque_db
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UN MAGASIN :
//
// Remplacer bibliotheque_db par magasin_db
// aux trois endroits.
//
// ASTUCE :
//
// Dans docker-compose.yaml, faire CTRL + H.
//
// Rechercher : voyage_db
// Remplacer : magasin_db
//
// Vérifier les modifications avant d'enregistrer.
//
// ==================================================
// 4. MODIFIER LE NOM DU VOLUME
// ==================================================
//
// Le volume permet de conserver les données
// même lorsque PostgreSQL est arrêté.
//
// Pour créer un stockage indépendant,
// utiliser un nouveau volume dans le nouveau projet.
//
// Selon le sujet :
//
// MonVoyage       --> voyage_data
// Ma Bibliothèque --> bibliotheque_data
// MonMagasin      --> magasin_data
// MonÉcole        --> ecole_data
//
// Le nom du volume apparaît à DEUX endroits.
//
// --------------------------------------------------
//
// ENDROIT 1 : Dans le service db.
//
// volumes:
//   - bibliotheque_data:/var/lib/postgresql
//
// --------------------------------------------------
//
// ENDROIT 2 : Tout en bas du fichier.
//
// volumes:
//   bibliotheque_data:
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UN MAGASIN :
//
// Remplacer bibliotheque_data par magasin_data
// aux deux endroits.
//
// Conserver /var/lib/postgresql avec postgres:18.
//
// ATTENTION :
//
// Ne pas supprimer les anciens volumes de MonVoyage.
//
// ==================================================
// 5. CHOISIR LES PORTS
// ==================================================
//
// Si plusieurs projets fonctionnent en même temps,
// ils doivent utiliser des ports externes différents.
//
// MONVOYAGE :
//
// PostgreSQL : "127.0.0.1:5433:5432"
// Application : "127.0.0.1:3002:3000"
// Adminer : "127.0.0.1:8081:8080"
//
// MA BIBLIOTHÈQUE :
//
// PostgreSQL : "127.0.0.1:5434:5432"
// Application : "127.0.0.1:3003:3000"
// Adminer : "127.0.0.1:8082:8080"
//
// MONMAGASIN (EXEMPLE) :
//
// PostgreSQL : "127.0.0.1:5435:5432"
// Application : "127.0.0.1:3004:3000"
// Adminer : "127.0.0.1:8083:8080"
//
// --------------------------------------------------
//
// COMMENT COMPRENDRE UN PORT ?
//
// "127.0.0.1:3003:3000"
//
// 127.0.0.1 --> Accessible localement.
// 3003      --> Port sur mon ordinateur.
// 3000      --> Port dans le conteneur.
//
// Si un port est occupé, modifier celui de gauche.
//
// Conserver généralement les ports internes :
//
// PostgreSQL --> 5432
// Next.js    --> 3000
// Adminer    --> 8080
//
// Pour vérifier les ports Docker utilisés :
//
// docker ps
//
// ==================================================
// 6. SÉCURISER POSTGRESQL
// ==================================================
//
// CORRECT :
//
// ports:
//   - "127.0.0.1:5434:5432"
//
// INCORRECT POUR NOTRE EXERCICE :
//
// ports:
//   - "5434:5432"
//
// Sans 127.0.0.1, PostgreSQL peut être accessible
// depuis l'extérieur de la machine.
//
// Pour un déploiement en production,
// on peut aussi ne publier aucun port PostgreSQL.
//
// ==================================================
// 7. GÉRER LE MOT DE PASSE
// ==================================================
//
// Dans docker-compose.yaml, conserver :
//
// POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
//
// Ne jamais écrire directement le vrai mot de passe
// dans docker-compose.yaml.
//
// Docker récupérera le mot de passe dans .env.
//
// ==================================================
// 8. COMPRENDRE DATABASE_URL
// ==================================================
//
// ATTENTION : IL EXISTE DEUX CONFIGURATIONS.
//
// --------------------------------------------------
//
// CAS A : NEXT.JS FONCTIONNE DANS DOCKER.
//
// Dans docker-compose.yaml :
//
// DATABASE_URL: postgresql://postgres:${POSTGRES_PASSWORD}@db:5432/bibliotheque_db
//
// Je conserve db:5432.
//
// db = nom du service PostgreSQL dans Docker.
//
// --------------------------------------------------
//
// CAS B : JE TRAVAILLE DEPUIS VS CODE.
//
// Dans .env :
//
// DATABASE_URL=postgresql://postgres:MON_MOT_DE_PASSE@localhost:5434/bibliotheque_db
//
// J'utilise localhost:5434.
//
// 5434 = port externe de PostgreSQL.
//
// --------------------------------------------------
//
// CE QU'IL FAUT RETENIR :
//
// Dans docker-compose.yaml --> db:5432
//
// Dans .env local          --> localhost:5434
//
// Le nom de la base reste identique.
//
// ==================================================
// 9. CRÉER OU MODIFIER .ENV.EXAMPLE
// ==================================================
//
// Aller à la racine du projet.
//
// Si le fichier n'existe pas :
//
// Clic droit > New File > .env.example
//
// POUR UNE BIBLIOTHÈQUE :
//
// POSTGRES_PASSWORD=CHANGE_ME
// DATABASE_URL=postgresql://postgres:CHANGE_ME@localhost:5434/bibliotheque_db
//
// --------------------------------------------------
//
// POUR UN MAGASIN :
//
// POSTGRES_PASSWORD=CHANGE_ME
// DATABASE_URL=postgresql://postgres:CHANGE_ME@localhost:5435/magasin_db
//
// --------------------------------------------------
//
// QUE DOIS-JE MODIFIER ?
//
// 1. Le port externe PostgreSQL.
// 2. Le nom de la base de données.
//
// Conserver CHANGE_ME.
//
// .env.example ne doit contenir aucun vrai secret.
//
// Ce fichier peut être envoyé sur GitHub.
//
// ==================================================
// 10. CRÉER LE FICHIER .ENV
// ==================================================
//
// Dans le terminal PowerShell de VS Code :
//
// Copy-Item .env.example .env
//
// Exécuter cette commande uniquement si .env
// n'existe pas encore.
//
// Ensuite, ouvrir .env.
//
// Remplacer les DEUX valeurs CHANGE_ME
// par le même mot de passe PostgreSQL.
//
// Exemple fictif :
//
// POSTGRES_PASSWORD=MON_MOT_DE_PASSE
// DATABASE_URL=postgresql://postgres:MON_MOT_DE_PASSE@localhost:5434/bibliotheque_db
//
// Utiliser un vrai mot de passe fort compatible URL,
// par exemple une longue chaîne aléatoire hexadécimale.
//
// ATTENTION :
//
// Le mot de passe doit être identique aux deux endroits.
//
// Le nom de la base doit correspondre à Docker Compose.
//
// Le port doit correspondre au port externe PostgreSQL.
//
// ==================================================
// 11. VÉRIFIER .GITIGNORE
// ==================================================
//
// Ouvrir .gitignore à la racine du projet.
//
// Vérifier que ces lignes existent :
//
// .env
// .env.*
// !.env.example
//
// Cela permet d'ignorer les fichiers secrets
// tout en autorisant .env.example.
//
// --------------------------------------------------
//
// Dans le terminal, vérifier :
//
// git check-ignore .env
//
// Résultat attendu :
//
// .env
//
// Vérifier aussi :
//
// git ls-files -- .env
//
// Aucun résultat ne doit apparaître.
//
// ATTENTION :
//
// Si .env était déjà suivi par Git,
// .gitignore ne suffit pas à le retirer.
//
// Ne jamais envoyer .env sur GitHub.
//
// ==================================================
// 12. VÉRIFIER DB/INDEX.TS
// ==================================================
//
// Aller dans db/index.ts.
//
// Ce fichier permet à Drizzle de se connecter
// à PostgreSQL.
//
// Exemple :
//
// import "dotenv/config"
// import { drizzle } from "drizzle-orm/node-postgres"
// import { Pool } from "pg"
//
// const pool = new Pool({
//   connectionString: process.env.DATABASE_URL,
// })
//
// export const db = drizzle({ client: pool })
//
// --------------------------------------------------
//
// SI LE PROFESSEUR CHANGE LE SUJET :
//
// Je ne dois généralement rien modifier ici.
//
// Ce fichier utilise automatiquement DATABASE_URL.
//
// Il ne contient pas directement le nom de la base.
//
// ==================================================
// 13. VÉRIFIER DRIZZLE.CONFIG.TS
// ==================================================
//
// Aller dans drizzle.config.ts.
//
// Exemple :
//
// import "dotenv/config"
// import { defineConfig } from "drizzle-kit"
//
// export default defineConfig({
//   schema: "./db/schema.ts",
//   out: "./drizzle",
//   dialect: "postgresql",
//   dbCredentials: {
//     url: process.env.DATABASE_URL!,
//   },
// })
//
// --------------------------------------------------
//
// EXPLICATION :
//
// schema --> Emplacement de la structure des tables.
//
// out --> Dossier des migrations SQL.
//
// dialect --> Type de base de données.
//
// url --> Adresse de connexion à PostgreSQL.
//
// SI LE PROFESSEUR CHANGE LE SUJET :
//
// Je ne dois généralement rien modifier ici.
//
// ==================================================
// 14. CE QUE JE CONSERVE DANS DOCKER COMPOSE
// ==================================================
//
// image: postgres:18
//
// image: adminer
//
// build:
//   context: .
//   dockerfile: Dockerfile
//
// NODE_ENV: production
//
// HOSTNAME: "0.0.0.0"
//
// PORT: "3000"
//
// healthcheck
//
// depends_on:
//   db:
//     condition: service_healthy
//
// --------------------------------------------------
//
// À QUOI SERVENT CES ÉLÉMENTS ?
//
// build --> Construit l'application avec Dockerfile.
//
// healthcheck --> Vérifie que PostgreSQL est prêt.
//
// depends_on --> Attend que PostgreSQL soit prêt.
//
// Pas besoin de recréer cette structure.
//
// ==================================================
// 15. VÉRIFIER LA CONFIGURATION
// ==================================================
//
// Dans le terminal PowerShell :
//
// docker compose config --quiet
//
// Si aucune erreur ne s'affiche,
// la configuration Compose est valide.
//
// Si le message suivant apparaît :
//
// The "POSTGRES_PASSWORD" variable is not set.
//
// Vérifier que .env existe à la racine du projet
// et contient POSTGRES_PASSWORD.
//
// Cette vérification ne teste pas encore
// le fonctionnement réel de la base de données.
//
// ==================================================
// EXEMPLE COMPLET : SI LE PROF DEMANDE UN MAGASIN
// ==================================================
//
// A. DANS DOCKER-COMPOSE.YAML :
//
// voyage_db   --> magasin_db
// voyage_data --> magasin_data
//
// PostgreSQL : "127.0.0.1:5435:5432"
// Application : "127.0.0.1:3004:3000"
// Adminer : "127.0.0.1:8083:8080"
//
// DATABASE_URL: postgresql://postgres:${POSTGRES_PASSWORD}@db:5432/magasin_db
//
// --------------------------------------------------
//
// B. DANS .ENV.EXAMPLE :
//
// POSTGRES_PASSWORD=CHANGE_ME
// DATABASE_URL=postgresql://postgres:CHANGE_ME@localhost:5435/magasin_db
//
// --------------------------------------------------
//
// C. DANS LE TERMINAL :
//
// Copy-Item .env.example .env
//
// Uniquement si .env n'existe pas encore.
//
// --------------------------------------------------
//
// D. DANS .ENV :
//
// Remplacer les deux CHANGE_ME par mon mot de passe.
//
// --------------------------------------------------
//
// E. VÉRIFIER .GITIGNORE :
//
// .env
// .env.*
// !.env.example
//
// --------------------------------------------------
//
// F. CONSERVER :
//
// db/index.ts
// drizzle.config.ts
// Dockerfile
//
// --------------------------------------------------
//
// G. VÉRIFIER :
//
// docker compose config --quiet
//
// ==================================================
// RÉSUMÉ RAPIDE — QUOI FAIRE À L'EXAMEN ?
// ==================================================
//
// 1. Ouvrir docker-compose.yaml.
//
// 2. Changer le nom de la base aux trois endroits.
//
// 3. Changer le nom du volume aux deux endroits.
//
// 4. Adapter les ports externes si nécessaire.
//
// 5. Modifier .env.example.
//
// 6. Créer ou adapter .env.
//
// 7. Vérifier le mot de passe et DATABASE_URL.
//
// 8. Vérifier .gitignore.
//
// 9. Conserver db/index.ts.
//
// 10. Conserver drizzle.config.ts.
//
// 11. Vérifier avec docker compose config --quiet.
//
// 12. Passer aux migrations PostgreSQL.
//
// ==================================================

// ==================================================
// ÉTAPE 14 — MIGRATIONS POSTGRESQL
// ==================================================
//
// OBJECTIF :
//
// Transformer les tables définies dans db/schema.ts
// en véritables tables dans PostgreSQL.
//
// ==================================================
// 1. VÉRIFIER QUE JE SUIS DANS LE BON PROJET
// ==================================================
//
// Ouvrir le terminal PowerShell dans VS Code.
//
// Get-Location
//
// Pour notre exercice :
//
// C:\Users\sabri\technoweb-bibliotheque
//
// Ne pas effectuer les modifications
// dans le projet original MonVoyage.
//
// ==================================================
// 2. VÉRIFIER LES FICHIERS AVANT LES MIGRATIONS
// ==================================================
//
// Vérifier que les fichiers suivants sont adaptés :
//
// db/schema.ts
// docker-compose.yaml
// .env.example
// .env
//
// schema.ts contient les nouvelles tables.
//
// docker-compose.yaml contient le nouveau nom
// de la base et du volume.
//
// .env contient le bon port, le bon nom de base
// et le mot de passe.
//
// ==================================================
// 3. SUPPRIMER LES ANCIENNES MIGRATIONS
// ==================================================
//
// CAS A : JE REPRENDS UNE COPIE DE MONVOYAGE
// POUR CRÉER UN NOUVEAU SITE AVEC UNE BASE VIDE.
//
// Les anciennes migrations concernent MonVoyage.
//
// Dans le terminal :
//
// Remove-Item -Recurse -Force .\drizzle
//
// Exécuter uniquement si le dossier drizzle existe
// et si je suis dans la copie du projet.
//
// --------------------------------------------------
//
// CAS B : JE MODIFIE UNE BASE EXISTANTE
// DONT JE DOIS CONSERVER LES DONNÉES.
//
// Ne pas supprimer le dossier drizzle.
//
// Je conserve les anciennes migrations
// et je génère une nouvelle migration.
//
// ATTENTION :
//
// Ne jamais supprimer les anciens volumes Docker
// si je souhaite conserver leurs données.
//
// ==================================================
// 4. GÉNÉRER LES NOUVELLES MIGRATIONS
// ==================================================
//
// Dans le terminal :
//
// npx drizzle-kit generate
//
// Cette commande lit db/schema.ts
// et génère les instructions SQL nécessaires.
//
// Exemple :
//
// Si schema.ts contient booksTable,
// Drizzle prépare la création de la table books.
//
// Si schema.ts contient productsTable,
// Drizzle prépare la création de la table products.
//
// Si schema.ts contient plusieurs tables,
// Drizzle prépare les migrations correspondantes.
//
// ATTENTION :
//
// generate ne crée pas encore les tables
// dans PostgreSQL.
//
// ==================================================
// 5. DÉMARRER POSTGRESQL ET ADMINER
// ==================================================
//
// Dans le terminal :
//
// docker compose up -d db adminer
//
// EXPLICATION :
//
// up      --> Démarrer les conteneurs.
// -d      --> Les laisser fonctionner en arrière-plan.
// db      --> Démarrer PostgreSQL.
// adminer --> Démarrer Adminer.
//
// Ensuite, vérifier :
//
// docker compose ps
//
// Attendre que PostgreSQL soit indiqué healthy.
//
// ==================================================
// 6. EXÉCUTER LES MIGRATIONS
// ==================================================
//
// Dans le terminal :
//
// npx drizzle-kit migrate
//
// Cette commande exécute les migrations SQL
// dans PostgreSQL.
//
// C'est à cette étape que les tables sont
// réellement créées ou modifiées.
//
// ==================================================
// 7. VÉRIFIER LES TABLES DANS ADMINER
// ==================================================
//
// Ouvrir le navigateur.
//
// Pour Ma Bibliothèque :
//
// http://localhost:8082
//
// Remplir les informations suivantes :
//
// Système        : PostgreSQL
// Serveur        : db
// Utilisateur    : postgres
// Mot de passe   : celui du fichier .env
// Base de données: bibliotheque_db
//
// Cliquer sur Connexion.
//
// Vérifier que les tables demandées existent.
//
// SI BIBLIOTHÈQUE :
//
// books
//
// SI MAGASIN :
//
// products
//
// SI ÉCOLE :
//
// students
//
// Si plusieurs tables sont demandées,
// vérifier chacune d'entre elles.
//
// Une table technique de suivi des migrations
// peut également être présente.
//
// ==================================================
// 8. SI LE PROFESSEUR DEMANDE UNE NOUVELLE COLONNE
// ==================================================
//
// Exemple : ajouter une quantité à un produit.
//
// A. Aller dans db/schema.ts.
//
// B. Ajouter dans productsTable :
//
// quantity: integer().default(0).notNull(),
//
// C. Vérifier l'import de integer.
//
// D. Enregistrer avec CTRL + S.
//
// E. Dans le terminal :
//
// npx drizzle-kit generate
// npx drizzle-kit migrate
//
// F. Vérifier la nouvelle colonne dans Adminer.
//
// G. Adapter le formulaire, actions.ts et les pages
// si cette colonne doit être saisie ou affichée.
//
// Ne pas supprimer les anciennes migrations
// si la base est déjà utilisée.
//
// ==================================================
// 9. SI UNE ERREUR APPARAÎT
// ==================================================
//
// ERREUR : ECONNREFUSED
//
// Vérifier que PostgreSQL fonctionne :
//
// docker compose ps
//
// Vérifier le port PostgreSQL dans .env.
//
// --------------------------------------------------
//
// ERREUR : password authentication failed
//
// Vérifier le mot de passe dans .env.
//
// Si le volume existe déjà, modifier .env ne change
// pas automatiquement le mot de passe de PostgreSQL.
//
// --------------------------------------------------
//
// ERREUR : database does not exist
//
// Vérifier le nom de la base dans :
//
// docker-compose.yaml
// .env
//
// --------------------------------------------------
//
// ERREUR : relation does not exist
//
// Vérifier si les migrations ont été exécutées :
//
// npx drizzle-kit migrate
//
// Vérifier également que l'application utilise
// la bonne base de données.
//
// --------------------------------------------------
//
// ERREUR : port is already allocated
//
// Un port est déjà utilisé par un autre service.
//
// Vérifier les conteneurs avec :
//
// docker ps
//
// Adapter le port externe dans docker-compose.yaml.
//
// Si le port PostgreSQL change,
// adapter également .env et .env.example.
//
// ==================================================
// RÉSUMÉ RAPIDE — COMMANDES À EXÉCUTER
// ==================================================
//
// 1. Get-Location
//
// 2. Remove-Item -Recurse -Force .\drizzle
//    UNIQUEMENT pour une copie avec une nouvelle base vide.
//
// 3. npx drizzle-kit generate
//
// 4. docker compose up -d db adminer
//
// 5. docker compose ps
//    Attendre que PostgreSQL soit healthy.
//
// 6. npx drizzle-kit migrate
//
// 7. Vérifier les tables dans Adminer.
//
// ==================================================
// CE QU'IL FAUT RETENIR ABSOLUMENT
// ==================================================
//
// schema.ts --> Je définis les tables.
//
// generate  --> Je prépare les instructions SQL.
//
// migrate   --> Je crée ou modifie les tables.
//
// Adminer   --> Je vérifie les tables et les données.
//
// ==================================================

// ==================================================
// ÉTAPE 15 — TESTER LE SITE EN LOCAL
// ==================================================
//
// OBJECTIF :
//
// Vérifier que le site fonctionne correctement
// avant de l'envoyer sur GitHub et sur la VM.
//
// ==================================================
// 1. VÉRIFIER POSTGRESQL
// ==================================================
//
// Dans le terminal PowerShell :
//
// docker compose ps
//
// PostgreSQL doit être démarré et healthy.
//
// Si PostgreSQL n'est pas démarré :
//
// docker compose up -d db adminer
//
// ==================================================
// 2. VÉRIFIER TYPESCRIPT
// ==================================================
//
// Dans le terminal :
//
// npx tsc --noEmit
//
// Cette commande vérifie les erreurs TypeScript.
//
// Si aucune erreur ne s'affiche,
// je peux passer à la vérification suivante.
//
// Si une erreur apparaît,
// ouvrir le fichier et la ligne indiqués.
//
// ==================================================
// 3. VÉRIFIER LA QUALITÉ DU CODE
// ==================================================
//
// npm run lint
//
// Cette commande vérifie les règles ESLint.
//
// Corriger les éventuelles erreurs.
//
// ==================================================
// 4. VÉRIFIER PRETTIER
// ==================================================
//
// Pour formater automatiquement les fichiers :
//
// npx prettier --write .
//
// Pour vérifier que les fichiers sont bien formatés :
//
// npx prettier --check .
//
// Résultat attendu :
//
// All matched files use Prettier code style!
//
// ==================================================
// 5. DÉMARRER LE SITE EN MODE DÉVELOPPEMENT
// ==================================================
//
// Dans le terminal :
//
// npm run dev -- --port 3004
//
// Attendre que Next.js affiche Ready.
//
// Ouvrir le navigateur :
//
// http://localhost:3004
//
// ATTENTION :
//
// Ce port correspond au serveur de développement.
//
// Le port du site dans Docker Compose
// peut être différent.
//
// Pour notre bibliothèque :
//
// Mode développement --> localhost:3004
// Mode Docker        --> localhost:3003
// Adminer            --> localhost:8082
//
// Si le port 3004 est occupé,
// choisir un autre port libre.
//
// ==================================================
// 6. TESTER CREATE — AJOUTER UN ÉLÉMENT
// ==================================================
//
// Dans le navigateur :
//
// Cliquer sur Ajouter un livre.
//
// Remplir les champs.
//
// Exemple :
//
// Titre  : Le Petit Prince
// Auteur : Antoine de Saint-Exupéry
// Résumé : Un récit sur les voyages d'un petit prince.
//
// Cliquer sur Ajouter le livre.
//
// VÉRIFIER :
//
// Le formulaire fonctionne.
// Le livre est enregistré.
// La redirection fonctionne.
// Le livre apparaît dans la liste.
//
// SI L'AJOUT NE FONCTIONNE PAS :
//
// Vérifier :
//
// app/books/new/page.tsx
// components/BookForm.tsx
// app/books/actions.ts --> createBook
//
// ==================================================
// 7. TESTER READ — AFFICHER UN ÉLÉMENT
// ==================================================
//
// Cliquer sur le titre du livre
// ou sur Voir le livre.
//
// VÉRIFIER :
//
// La page de détail s'ouvre.
// Le titre est correct.
// L'auteur est correct.
// Le résumé complet est affiché.
// La date d'ajout est affichée.
//
// SI LE DÉTAIL NE FONCTIONNE PAS :
//
// Vérifier :
//
// components/BookCard.tsx
// app/books/[id]/page.tsx
//
// Vérifier également que le Link contient
// le bon chemin et le bon identifiant.
//
// ==================================================
// 8. TESTER UPDATE — MODIFIER UN ÉLÉMENT
// ==================================================
//
// Dans la page de détail :
//
// Cliquer sur Modifier.
//
// VÉRIFIER :
//
// Le formulaire contient les anciennes valeurs.
//
// Modifier le titre.
//
// Exemple : Le Petit Prince - Nouvelle édition.
//
// Cliquer sur Enregistrer les modifications.
//
// VÉRIFIER :
//
// La modification est enregistrée.
// La redirection fonctionne.
// Le nouveau titre apparaît sur le site.
//
// SI LA MODIFICATION NE FONCTIONNE PAS :
//
// Vérifier :
//
// app/books/[id]/edit/page.tsx
// components/BookForm.tsx
// app/books/actions.ts --> updateBook
//
// ==================================================
// 9. TESTER DELETE — SUPPRIMER UN ÉLÉMENT
// ==================================================
//
// Dans la page de détail :
//
// Cliquer sur Supprimer.
//
// VÉRIFIER :
//
// Le livre disparaît de la liste.
// La redirection fonctionne.
// Le livre est supprimé dans PostgreSQL.
//
// SI LA SUPPRESSION NE FONCTIONNE PAS :
//
// Vérifier :
//
// app/books/[id]/page.tsx
// app/books/actions.ts --> deleteBook
//
// Vérifier notamment :
//
// const deleteAction = deleteBook.bind(null, book.id)
//
// Et :
//
// <form action={deleteAction}>
//   <Button variant="danger">Supprimer</Button>
// </form>
//
// ==================================================
// 10. TESTER LES CHAMPS OBLIGATOIRES
// ==================================================
//
// Ouvrir le formulaire d'ajout.
//
// Laisser un champ obligatoire vide.
//
// Cliquer sur Ajouter.
//
// VÉRIFIER :
//
// Le navigateur empêche l'envoi du formulaire.
//
// Si cela ne fonctionne pas,
// vérifier required dans BookForm.tsx.
//
// Exemple :
//
// <input name="title" required />
//
// Si une validation côté serveur est demandée,
// vérifier également actions.ts.
//
// ==================================================
// 11. TESTER LE TRI DES ÉLÉMENTS
// ==================================================
//
// Ajouter plusieurs livres à des moments différents.
//
// Si le professeur demande les plus récents en premier,
// vérifier que les derniers livres ajoutés
// apparaissent en haut de la liste.
//
// SI LE TRI NE FONCTIONNE PAS :
//
// Aller dans app/page.tsx.
//
// Vérifier :
//
// .orderBy(desc(booksTable.createdAt))
//
// ==================================================
// 12. TESTER UNE PAGE INEXISTANTE
// ==================================================
//
// Ouvrir l'adresse d'un livre inexistant.
//
// Exemple :
//
// http://localhost:3004/books/999999
//
// Vérifier que le site affiche une page 404.
//
// SI CELA NE FONCTIONNE PAS :
//
// Aller dans app/books/[id]/page.tsx.
//
// Vérifier :
//
// if (!book) {
//   notFound()
// }
//
// Faire également cette vérification
// pour la page de modification.
//
// ==================================================
// 13. VÉRIFIER LES DONNÉES DANS ADMINER
// ==================================================
//
// Ouvrir :
//
// http://localhost:8082
//
// Se connecter à PostgreSQL.
//
// Ouvrir la table books.
//
// Vérifier les données après chaque opération.
//
// CREATE --> Une nouvelle ligne apparaît.
//
// READ   --> Les informations affichées correspondent
//            aux informations de PostgreSQL.
//
// UPDATE --> La ligne est modifiée.
//
// DELETE --> La ligne disparaît.
//
// Cela permet de vérifier que le site communique
// réellement avec PostgreSQL.
//
// ==================================================
// 14. SI LE SITE NE FONCTIONNE PAS
// ==================================================
//
// CAS A : LE SITE NE S'OUVRE PAS.
//
// Vérifier que npm run dev est démarré.
//
// Vérifier que j'utilise le bon port.
//
// --------------------------------------------------
//
// CAS B : ERREUR DE CONNEXION À POSTGRESQL.
//
// docker compose ps
//
// Vérifier DATABASE_URL dans .env.
//
// --------------------------------------------------
//
// CAS C : ERREUR 404 SUR UN LIEN.
//
// Vérifier href dans le composant Link.
//
// Vérifier que le fichier page.tsx existe
// dans le dossier correspondant.
//
// --------------------------------------------------
//
// CAS D : LES DONNÉES NE S'ENREGISTRENT PAS.
//
// Vérifier actions.ts.
//
// Vérifier les noms des champs dans BookForm.tsx.
//
// Exemple :
//
// name="title"
//
// doit correspondre à :
//
// formData.get("title")
//
// et à la colonne title dans schema.ts.
//
// --------------------------------------------------
//
// CAS E : LA LISTE NE S'ACTUALISE PAS.
//
// Vérifier revalidatePath() dans actions.ts.
//
// Vérifier que revalidatePath est placé
// avant redirect.
//
// ==================================================
// 15. ARRÊTER LE MODE DÉVELOPPEMENT
// ==================================================
//
// Dans le terminal où Next.js fonctionne :
//
// CTRL + C
//
// Cela arrête le serveur Next.js.
//
// PostgreSQL et Adminer continuent à fonctionner.
//
// ==================================================
// RÉSUMÉ RAPIDE — COMMANDES À EXÉCUTER
// ==================================================
//
// 1. docker compose ps
//
// 2. npx tsc --noEmit
//
// 3. npm run lint
//
// 4. npx prettier --write .
//
// 5. npx prettier --check .
//
// 6. npm run dev -- --port 3004
//
// 7. Ouvrir localhost:3004.
//
// 8. Tester CREATE, READ, UPDATE et DELETE.
//
// 9. Vérifier les données dans Adminer.
//
// 10. Arrêter le serveur avec CTRL + C.
//
// ==================================================
// CE QU'IL FAUT RETENIR ABSOLUMENT
// ==================================================
//
// CREATE --> Ajouter.
//
// READ   --> Afficher.
//
// UPDATE --> Modifier.
//
// DELETE --> Supprimer.
//
// Si le professeur change le sujet,
// la méthode de test reste identique.
//
// ==================================================

// ==================================================
// ÉTAPE 16 — CONSTRUCTION DOCKER
// ==================================================
//
// OBJECTIF :
//
// Construire et tester la version finale du site
// avant de l'envoyer sur GitHub et sur la VM.
//
// ==================================================
// 1. ARRÊTER LE MODE DÉVELOPPEMENT
// ==================================================
//
// Si npm run dev fonctionne encore,
// aller dans son terminal et faire :
//
// CTRL + C
//
// Cela arrête Next.js en mode développement.
//
// PostgreSQL et Adminer continuent à fonctionner.
//
// ==================================================
// 2. VÉRIFIER QUE JE SUIS DANS LE BON PROJET
// ==================================================
//
// Dans le terminal PowerShell :
//
// Get-Location
//
// Pour notre exercice :
//
// C:\Users\sabri\technoweb-bibliotheque
//
// Toujours vérifier avant de construire Docker.
//
// ==================================================
// 3. MODIFIER DOCKER-ENTRYPOINT.SH
// ==================================================
//
// Aller à la racine du projet.
//
// Ouvrir docker-entrypoint.sh.
//
// Pour une bibliothèque, voici le code :
//
// #!/bin/sh
// set -e
// echo "Demarrage de Ma Bibliotheque..."
// node scripts/migrate.mjs
// exec node server.js
//
// --------------------------------------------------
//
// SI LE PROF DEMANDE UN MAGASIN :
//
// echo "Demarrage de MonMagasin..."
//
// SI LE PROF DEMANDE UNE ÉCOLE :
//
// echo "Demarrage de MonEcole..."
//
// SI LE PROF DEMANDE UNE AGENCE DE VOYAGE :
//
// echo "Demarrage de MonVoyage..."
//
// --------------------------------------------------
//
// EXPLICATION :
//
// set -e
// --> Arrête le script si une commande échoue.
//
// echo
// --> Affiche un message dans les logs Docker.
//
// node scripts/migrate.mjs
// --> Exécute les migrations PostgreSQL.
//
// exec node server.js
// --> Démarre l'application Next.js.
//
// --------------------------------------------------
//
// ATTENTION :
//
// En bas à droite de VS Code,
// vérifier que docker-entrypoint.sh utilise LF.
//
// Si CRLF est affiché :
//
// Cliquer sur CRLF > Sélectionner LF > CTRL + S.
//
// Cela évite les problèmes d'exécution sous Linux.
//
// ==================================================
// 4. VÉRIFIER LE DOCKERFILE
// ==================================================
//
// Aller à la racine du projet.
//
// Ouvrir Dockerfile.
//
// Si le professeur change uniquement le sujet,
// je peux généralement conserver le Dockerfile.
//
// Le Dockerfile sert à :
//
// - Installer les dépendances.
// - Construire l'application Next.js.
// - Préparer les fichiers de production.
// - Démarrer l'application.
//
// Vérifier également que scripts/migrate.mjs existe.
//
// Ne pas supprimer ces fichiers.
//
// ==================================================
// 5. CORRIGER LA MISE EN FORME DU CODE
// ==================================================
//
// Dans le terminal PowerShell :
//
// npx prettier --write .
//
// Cette commande corrige automatiquement
// la mise en forme des fichiers pris en charge.
//
// Ensuite :
//
// npx prettier --check .
//
// Résultat attendu :
//
// All matched files use Prettier code style!
//
// ==================================================
// 6. VÉRIFIER TYPESCRIPT
// ==================================================
//
// Dans le terminal :
//
// npx tsc --noEmit
//
// Si aucune erreur ne s'affiche,
// la vérification TypeScript est réussie.
//
// Si une erreur apparaît,
// corriger le fichier indiqué avant de continuer.
//
// ==================================================
// 7. VÉRIFIER ESLINT
// ==================================================
//
// Dans le terminal :
//
// npm run lint
//
// Cette commande vérifie la qualité du code.
//
// Corriger les éventuelles erreurs
// avant de construire Docker.
//
// ==================================================
// 8. VÉRIFIER LA CONFIGURATION DOCKER
// ==================================================
//
// Vérifier que les fichiers suivants sont prêts :
//
// docker-compose.yaml
// Dockerfile
// docker-entrypoint.sh
// .env
// db/schema.ts
// drizzle
//
// Dans le terminal :
//
// docker compose config --quiet
//
// Si aucune erreur ne s'affiche,
// je peux passer à la construction.
//
// ==================================================
// 9. CONSTRUIRE ET DÉMARRER DOCKER
// ==================================================
//
// Dans le terminal PowerShell :
//
// docker compose up --build -d
//
// EXPLICATION :
//
// docker compose
// --> Utilise docker-compose.yaml.
//
// up
// --> Démarre les services.
//
// --build
// --> Reconstruit l'image avec le nouveau code.
//
// -d
// --> Laisse les conteneurs fonctionner
//     en arrière-plan.
//
// --------------------------------------------------
//
// ATTENTION :
//
// Après avoir modifié le code du site,
// utiliser --build pour intégrer les modifications
// dans l'image Docker.
//
// docker compose up -d
//
// ne reconstruit pas systématiquement l'image.
//
// ==================================================
// 10. VÉRIFIER LES CONTENEURS
// ==================================================
//
// Dans le terminal :
//
// docker compose ps
//
// Je dois retrouver les trois services :
//
// db      --> PostgreSQL.
// app     --> Application Next.js.
// adminer --> Interface de gestion PostgreSQL.
//
// Vérifier que :
//
// db est healthy.
// app est Up.
// adminer est Up.
//
// Si app est Exited ou Restarting,
// consulter les logs.
//
// ==================================================
// 11. VÉRIFIER LES LOGS DE L'APPLICATION
// ==================================================
//
// Dans le terminal :
//
// docker compose logs app --tail 50
//
// Cette commande affiche les 50 dernières lignes
// des logs de l'application.
//
// Résultats attendus :
//
// Demarrage de Ma Bibliotheque...
// Migrations exécutées sans erreur.
// Next.js Ready.
//
// --------------------------------------------------
//
// POUR SUIVRE LES LOGS EN DIRECT :
//
// docker compose logs -f app
//
// Pour quitter l'affichage des logs :
//
// CTRL + C
//
// Cela n'arrête pas le conteneur.
//
// ==================================================
// 12. OUVRIR LE SITE DANS LE NAVIGATEUR
// ==================================================
//
// Utiliser le port externe défini
// dans docker-compose.yaml.
//
// MONVOYAGE :
//
// http://localhost:3002
//
// MA BIBLIOTHÈQUE :
//
// http://localhost:3003
//
// MONMAGASIN (EXEMPLE) :
//
// http://localhost:3004
//
// --------------------------------------------------
//
// COMMENT SAVOIR QUEL PORT UTILISER ?
//
// Dans docker-compose.yaml :
//
// ports:
//   - "127.0.0.1:3003:3000"
//
// 3003 = port à utiliser dans le navigateur.
//
// En cas de doute :
//
// docker compose ps
//
// ==================================================
// 13. VÉRIFIER LA ROUTE HEALTH
// ==================================================
//
// Pour Ma Bibliothèque, ouvrir :
//
// http://localhost:3003/api/health
//
// Si la route health fonctionne correctement,
// elle doit renvoyer une réponse HTTP 200.
//
// Le fichier correspondant est :
//
// app/api/health/route.ts
//
// Cette route sera également utile
// lors du déploiement sur la VM.
//
// Attention : une réponse HTTP 200 ne garantit pas
// que toutes les fonctionnalités CRUD fonctionnent.
//
// ==================================================
// 14. TESTER LE CRUD DANS DOCKER
// ==================================================
//
// Même si j'ai déjà testé avec npm run dev,
// je dois refaire les tests dans Docker.
//
// CREATE :
//
// Ajouter un livre.
//
// READ :
//
// Afficher le livre et ses informations.
//
// UPDATE :
//
// Modifier le livre.
//
// DELETE :
//
// Supprimer le livre.
//
// Vérifier que les données sont correctement
// enregistrées et supprimées dans Adminer.
//
// Pour Ma Bibliothèque :
//
// http://localhost:8082
//
// ==================================================
// 15. SI UNE ERREUR APPARAÎT
// ==================================================
//
// CAS A : DOCKER NE CONSTRUIT PAS L'IMAGE.
//
// Regarder le message d'erreur dans le terminal.
//
// Vérifier notamment :
//
// Dockerfile
// package.json
// package-lock.json
// Les imports TypeScript.
//
// --------------------------------------------------
//
// CAS B : LE CONTENEUR APP NE DÉMARRE PAS.
//
// Exécuter :
//
// docker compose logs app --tail 50
//
// Vérifier :
//
// docker-entrypoint.sh
// DATABASE_URL
// Les migrations.
//
// --------------------------------------------------
//
// CAS C : LE SITE NE S'OUVRE PAS.
//
// Exécuter :
//
// docker compose ps
//
// Vérifier le port utilisé dans le navigateur.
//
// --------------------------------------------------
//
// CAS D : LE SITE AFFICHE ENCORE L'ANCIEN PROJET.
//
// Vérifier le dossier :
//
// Get-Location
//
// Vérifier les conteneurs et leurs ports :
//
// docker ps
//
// Reconstruire le bon projet si nécessaire :
//
// docker compose up --build -d
//
// --------------------------------------------------
//
// CAS E : ERREUR DE CONNEXION À POSTGRESQL.
//
// Vérifier que db est healthy.
//
// Vérifier DATABASE_URL dans docker-compose.yaml.
//
// Dans Docker, utiliser :
//
// @db:5432
//
// Ne pas utiliser localhost:5434
// pour connecter deux conteneurs entre eux.
//
// --------------------------------------------------
//
// CAS F : UNE TABLE N'EXISTE PAS.
//
// Vérifier les migrations dans le dossier drizzle.
//
// Vérifier les logs de scripts/migrate.mjs.
//
// Vérifier que l'application utilise la bonne base.
//
// Ne pas supprimer les volumes pour résoudre
// automatiquement une erreur de migration.
//
// ==================================================
// 16. SI JE MODIFIE ENCORE LE CODE
// ==================================================
//
// Après avoir corrigé un fichier :
//
// CTRL + S
//
// npx prettier --write .
//
// npx tsc --noEmit
//
// npm run lint
//
// docker compose up --build -d
//
// docker compose ps
//
// Tester à nouveau le site.
//
// ==================================================
// 17. COMMENT ARRÊTER LES CONTENEURS ?
// ==================================================
//
// Pour arrêter temporairement les services :
//
// docker compose stop
//
// Pour les redémarrer :
//
// docker compose up -d
//
// Pour supprimer les conteneurs et le réseau
// du projet tout en conservant les volumes nommés :
//
// docker compose down
//
// ATTENTION :
//
// Ne pas utiliser docker compose down -v
// si je souhaite conserver mes données PostgreSQL.
//
// ==================================================
// RÉSUMÉ RAPIDE — COMMANDES À EXÉCUTER
// ==================================================
//
// 1. CTRL + C
//
// 2. Get-Location
//
// 3. Modifier docker-entrypoint.sh.
//
// 4. Conserver le Dockerfile.
//
// 5. npx prettier --write .
//
// 6. npx prettier --check .
//
// 7. npx tsc --noEmit
//
// 8. npm run lint
//
// 9. docker compose config --quiet
//
// 10. docker compose up --build -d
//
// 11. docker compose ps
//
// 12. docker compose logs app --tail 50
//
// 13. Ouvrir http://localhost:3003.
//
// 14. Vérifier /api/health.
//
// 15. Tester les quatre opérations CRUD.
//
// 16. Vérifier les données dans Adminer.
//
// ==================================================
// CE QU'IL FAUT RETENIR ABSOLUMENT
// ==================================================
//
// npm run dev
// --> Tester le site en développement.
//
// docker compose up --build -d
// --> Construire et démarrer la version Docker.
//
// docker compose ps
// --> Vérifier les conteneurs.
//
// docker compose logs app --tail 50
// --> Comprendre les erreurs de l'application.
//
// docker ps
// --> Vérifier tous les conteneurs et leurs ports.
//
// Si le professeur change le sujet,
// les commandes restent identiques.
//
// ==================================================

// ==================================================
// SI LE PROFESSEUR CHANGE LE SUJET
// ==================================================
//
// Toutes ces commandes restent identiques.
//
// Que ce soit :
//
// - Une bibliothèque
// - Une agence de voyages
// - Un magasin
// - Une école
// - Un restaurant
//
// La méthode de construction Docker ne change pas.

// ==================================================
// VÉRIFICATIONS FINALES — ÉVITER L'ÉCHEC IMMÉDIAT
// ET LA PERTE DE 4 POINTS
// ==================================================
//
// Toutes les commandes suivantes sont à exécuter
// dans le terminal VS Code (PowerShell),
// sauf la dernière partie concernant la VM.
//
// ==================================================
// 1. VÉRIFIER QUE JE SUIS DANS LE BON PROJET
// ==================================================
//
// Get-Location
//
// Résultat attendu :
// C:\Users\sabri\technoweb-examen
//
// ==================================================
// 2. VÉRIFIER LA SÉCURITÉ DU .ENV
// ==================================================
//
// Test-Path .env
//
// Résultat attendu : True
//
// Test-Path .env.example
//
// Résultat attendu : True
//
// git check-ignore .env
//
// Résultat attendu : .env
//
// git ls-files -- .env
//
// Résultat attendu : RIEN
//
// git log --all -- .env
//
// Résultat attendu : RIEN
//
// Si .env est présent dans Git ou son historique :
// ÉCHEC IMMÉDIAT.
//
// Vérifier aussi qu'aucun vrai mot de passe
// n'est présent dans :
//
// - .env.example
// - docker-compose.yaml
// - docker-compose.prod.yaml
// - drizzle.config.ts
// - le code source
// - l'historique Git
//
// Les mots de passe doivent venir des variables
// d'environnement et non être écrits dans le code.
//
// ==================================================
// 3. VÉRIFIER LES COMMANDES INTERDITES
// ==================================================
//
// Copier cette commande dans PowerShell :
//
// Get-ChildItem app,components,lib,db -Recurse -File | Select-String -Pattern 'use client|useState|useEffect|useActionState|useFormStatus|useReducer|useRef|useMemo|useCallback|useContext|dangerouslySetInnerHTML|sql\.raw|NEXT_PUBLIC_|db\.query|onClick|onChange'
//
// Résultat idéal : RIEN.
//
// SI JE TROUVE :
//
// "use client" ou un hook React :
// --> PERTE DE 4 POINTS.
//
// dangerouslySetInnerHTML :
// --> ÉCHEC IMMÉDIAT.
//
// sql.raw ou injection SQL par concaténation :
// --> ÉCHEC IMMÉDIAT.
//
// Un secret dans NEXT_PUBLIC_ :
// --> ÉCHEC IMMÉDIAT.
//
// db.query :
// --> API interdite par le professeur.
//
// onClick ou onChange :
// --> Gestionnaires interdits par le professeur.
//
// ATTENTION : cette recherche est un premier contrôle.
// Vérifier également le code manuellement.
//
// ==================================================
// 4. VÉRIFIER PRETTIER
// ==================================================
//
// npx prettier --check .
//
// Résultat attendu :
// All matched files use Prettier code style!
//
// Si Prettier échoue :
// --> PERTE DE 4 POINTS.
//
// COMMENT CORRIGER ?
//
// npx prettier --write .
// npx prettier --check .
//
// ==================================================
// 5. VÉRIFIER TYPESCRIPT ET ESLINT
// ==================================================
//
// npx tsc --noEmit
// npm run lint
//
// Résultat attendu : aucune erreur.
//
// Si une erreur apparaît, la corriger avant
// de construire l'application Docker.
//
// ==================================================
// 6. VÉRIFIER LES ACTIONS CRUD
// ==================================================
//
// Aller dans app/books/actions.ts
// ou app/voyages/actions.ts selon le sujet.
//
// Vérifier :
//
// "use server"
//
// Création     : db.insert()
// Modification : db.update()
// Suppression  : db.delete()
// Lecture      : db.select()
//
// Vérifier revalidatePath() après chaque mutation.
//
// La modification et la suppression doivent
// passer par des Server Actions et des formulaires.
//
// JAMAIS modifier ou supprimer via une requête GET.
//
// Sinon : ÉCHEC IMMÉDIAT.
//
// ==================================================
// 7. VÉRIFIER LA SÉCURITÉ DE POSTGRESQL
// ==================================================
//
// Ouvrir docker-compose.yaml
// et docker-compose.prod.yaml.
//
// MAUVAIS :
//
// ports:
//   - "5432:5432"
//
// PostgreSQL est exposé publiquement.
// --> ÉCHEC IMMÉDIAT.
//
// CORRECT EN LOCAL :
//
// ports:
//   - "127.0.0.1:5433:5432"
//
// CORRECT EN PRODUCTION :
//
// Ne pas publier le port de PostgreSQL.
//
// Vérifier les conteneurs :
//
// docker compose ps
//
// ==================================================
// 8. VÉRIFIER QUE DOCKER FONCTIONNE
// ==================================================
//
// docker compose up --build -d
//
// docker compose ps
//
// docker compose logs --tail=50 app
//
// Résultat attendu :
//
// - Construction Docker réussie.
// - PostgreSQL healthy.
// - Application démarrée.
// - Next.js Ready.
// - Aucune erreur de migration.
//
// Si Docker ne construit pas ou ne démarre pas :
// --> ÉCHEC IMMÉDIAT.
//
// ==================================================
// 9. TESTER LE CRUD DANS LE NAVIGATEUR
// ==================================================
//
// Pour MonVoyage avec notre configuration Docker :
//
// http://localhost:3002
//
// Tester obligatoirement :
//
// 1. Ajouter un élément.
// 2. Vérifier son apparition dans la liste.
// 3. Consulter son détail.
// 4. Modifier l'élément.
// 5. Vérifier que la modification est visible.
// 6. Actualiser la page.
// 7. Supprimer l'élément.
//
// Si PostgreSQL ne permet pas de lire ou écrire :
// --> ÉCHEC IMMÉDIAT.
//
// ==================================================
// 10. DERNIÈRE VÉRIFICATION AVANT GIT PUSH
// ==================================================
//
// git add .
// git status
// git diff --cached
//
// Vérifier qu'aucun fichier .env ni aucun secret
// ne sera envoyé sur GitHub.
//
// git commit -m "Projet examen final"
//
// git push -u origin main
//
// Vérifier que GitHub Actions est vert.
//
// ==================================================
// 11. VÉRIFIER LE DÉPLOIEMENT SUR LA VM
// ==================================================
//
// CETTE PARTIE SE FAIT DANS PUTTY.
//
// cd ~/technoweb-examen
//
// docker compose -f docker-compose.prod.yaml ps
//
// docker compose -f docker-compose.prod.yaml logs --tail=30 app
//
// curl -i http://127.0.0.1:3002/api/health
//
// Résultat attendu : HTTP 200 OK.
//
// Adapter le dossier, le port et le nom du fichier
// si ma configuration finale est différente.
//
// Ensuite, ouvrir le lien public dans le navigateur :
//
// http://pat.infolab.ecam.be:60827
//
// Vérifier que c'est bien mon nouveau projet
// et non mon ancien MonBlog.
//
// Refaire les tests CRUD sur le lien public.
//
// Si l'application est inaccessible :
// --> ÉCHEC IMMÉDIAT.
//
// ==================================================
// SI TOUT EST BON : JE PEUX RENDRE MON PROJET
// ==================================================

// ==================================================
// SYNTHÈSE EXAMEN — GITHUB + VM + NGINX
// ==================================================
//
// ÉTAPE 1 — ADAPTER LES NOMS SELON LE SUJET DU PROF
//
// Si le prof demande une agence de voyages :
//
// Base de données : voyage_db
// Volume          : voyage_data
//
// Si le prof demande une bibliothèque :
//
// Base de données : bibliotheque_db
// Volume          : bibliotheque_data
//
// Si le prof demande un magasin :
//
// Base de données : magasin_db
// Volume          : magasin_data
//
// --------------------------------------------------
//
// CE QUE JE PEUX CONSERVER POUR TOUS LES SUJETS :
//
// Dossier VS Code : technoweb-examen
// Dépôt GitHub    : technoweb-examen
// Port du site    : 3002
// Port PostgreSQL local : 5433
// Alias Nginx     : monvoyage-app
//
// L'alias est un nom technique.
// Il ne détermine pas le contenu du site.
//
// ==================================================
// ÉTAPE 2 — ADAPTER LES FICHIERS DE CONFIGURATION
// ==================================================
//
// EXEMPLE : LE PROF DEMANDE UNE BIBLIOTHÈQUE.
//
// Dans docker-compose.yaml ET docker-compose.prod.yaml :
//
// Remplacer voyage_db par bibliotheque_db.
//
// Remplacer voyage_data par bibliotheque_data.
//
// Vérifier les trois endroits concernant la base :
//
// POSTGRES_DB: bibliotheque_db
//
// DATABASE_URL: postgresql://postgres:${POSTGRES_PASSWORD}@db:5432/bibliotheque_db
//
// healthcheck:
//   test: ["CMD-SHELL", "pg_isready -U postgres -d bibliotheque_db"]
//
// Vérifier les deux endroits concernant le volume :
//
// Dans le service db :
//
// volumes:
//   - bibliotheque_data:/var/lib/postgresql
//
// En bas du fichier :
//
// volumes:
//   bibliotheque_data:
//
// --------------------------------------------------
//
// Dans .env ET .env.example EN LOCAL :
//
// DATABASE_URL=postgresql://postgres:MOT_DE_PASSE@localhost:5433/bibliotheque_db
//
// Dans .env.example, utiliser un faux mot de passe.
//
// --------------------------------------------------
//
// Dans docker-entrypoint.sh :
//
// echo "Demarrage de Ma Bibliotheque..."
//
// --------------------------------------------------
//
// Dans docker-compose.prod.yaml, conserver :
//
// image: ${IMAGE_NAME}:${IMAGE_TAG:-latest}
//
// ports:
//   - "127.0.0.1:3002:3000"
//
// Réseau externe : monblog_backend
// Alias du service app : monvoyage-app
//
// Vérifier également que les migrations correspondent
// au nouveau sujet et à la nouvelle base.
//
// ==================================================
// ÉTAPE 3 — VÉRIFIER LE PROJET
// ==================================================
//
// Dans le terminal VS Code :
//
//npx prettier --write .
//npx prettier --check .
//npx tsc --noEmit
//npm run lint
//docker compose up --build -d
//docker compose ps
//
// Ouvrir http://localhost:3002.
//
// Tester toutes les fonctionnalités.
//

// ==================================================
// ÉTAPE 4 — CRÉER LE DÉPÔT GITHUB
// ==================================================
//
// Je travaille déjà dans mon dossier technoweb-examen.
//
// J'ai modifié le code de MonVoyage selon
// le sujet demandé par le professeur.
//
// Je conserve le nom technoweb-examen,
// quel que soit le sujet de l'examen.
//
// Aller sur https://github.com/new
//
// Owner : Sabri-ben
// Repository name : technoweb-examen
//
// Choisir Public ou Private selon les consignes.
//
// Ne pas cocher Add README.
// Ne pas ajouter de .gitignore ni de licence.
//
// Cliquer sur Create repository.
//
// Si le bon dépôt existe déjà, passer cette étape.
//
// ==================================================
// ÉTAPE 5 — ENVOYER LE PROJET SUR GITHUB
// ==================================================
//
// DANS LE TERMINAL VS CODE :
//
// cd C:\Users\sabri\technoweb-examen
//
// Vérifier que je suis dans le bon projet :
//
// Get-Location
//
// Ensuite :
//
// git init
// git branch -M main
//
// Vérifier que .env ne sera pas envoyé :
//
// git check-ignore .env
// git ls-files -- .env
// git log --all -- .env
//
// La première commande doit afficher .env.
// Les deux dernières doivent être vides.
//
// Vérifier également l'absence de secrets
// dans les autres fichiers et l'historique Git.
//
// --------------------------------------------------
// VÉRIFIER LES WORKFLOWS DU PROFESSEUR
// --------------------------------------------------
//
// Dans VS Code, aller dans .github/workflows.
//
// 01-ci-build.yml :
//
// Vérifier qu'il construit et publie mon image
// Docker sur GHCR.
//
// Vérifier que le script typecheck existe
// dans package.json si le workflow l'utilise.
//
// 02-ci-cd-ssh.yml :
//
// Désactiver l'ancien workflow automatique
// s'il est encore configuré pour MonBlog.
//
// Je suis d'abord la phase 1 du professeur :
// CI automatique + déploiement manuel sur la VM.

// ==================================================
// SI GITHUB ACTIONS EST ROUGE
// ==================================================
//
// Aller sur GitHub > Actions.
//
// Cliquer sur le workflow rouge.
//
// Cliquer sur verify-and-publish.
//
// Ouvrir l'étape en rouge pour identifier l'erreur.
//
// --------------------------------------------------
// SI ERREUR PRETTIER :
//
// npx prettier --write .
//
// SI ERREUR TYPESCRIPT :
//
// npx tsc --noEmit
//
// Corriger le fichier et la ligne indiqués.
//
// SI ERREUR LINT :
//
// npm run lint
//
// Corriger le fichier et la ligne indiqués.
//
// SI ERREUR BUILD DOCKER :
//
// docker compose build app
//
// Lire l'erreur et corriger sa cause.
//
// SI ERREUR "Missing script: typecheck" :
//
// Aller dans package.json.
//
// Dans "scripts", ajouter :
//
// "typecheck": "tsc --noEmit"
//
// --------------------------------------------------
// APRÈS AVOIR CORRIGÉ L'ERREUR :
// --------------------------------------------------
//
// npx prettier --write .
// npx prettier --check .
// npx tsc --noEmit
// npm run lint
//
// Si tout fonctionne :
//
// git add .
// git status
// git diff --cached
// git commit -m "Correction erreur CI" (pour quitter appuie sur q)
// git push
//
// Retourner sur GitHub > Actions.
//
// Attendre que le nouveau workflow soit vert.
//
// Si le workflow est vert et l'image disponible :
//
// PASSER AU DÉPLOIEMENT SUR LA VM.
//
//Pour ton examen
//Après avoir effectué ton commit et ton push sur le dépôt technoweb-examen, tu devras :
//1. Aller dans Actions.
//2. Sélectionner CI - Build and Push Docker Image.
//3. Cliquer sur Run workflow.
//4. Sélectionner main.
//5. Confirmer Run workflow.
//6. Attendre la coche verte.
// ==================================================

//
// --------------------------------------------------
// ENREGISTRER MON TRAVAIL
// --------------------------------------------------
//
// git add .
// git status
// git diff --cached
//
// Vérifier qu'aucun mot de passe réel n'est présent.
//
// Appuyer sur q pour quitter git diff si nécessaire.
//
// git commit -m "Projet examen TechnoWeb"
//
// --------------------------------------------------
// RELIER MON PROJET AU DÉPÔT GITHUB
// --------------------------------------------------
//
// git remote -v
//
// CAS 1 : RIEN NE S'AFFICHE.
//
// git remote add origin https://github.com/Sabri-ben/technoweb-examen.git
//
// CAS 2 : L'ANCIEN DÉPÔT BLOG S'AFFICHE.
//
// git remote set-url origin https://github.com/Sabri-ben/technoweb-examen.git
//
// CAS 3 : TECHNOWEB-EXAMEN S'AFFICHE DÉJÀ.
//
// Ne rien modifier.
//
// --------------------------------------------------
// ENVOYER MON TRAVAIL SUR GITHUB
// --------------------------------------------------
//
// Vérifier une dernière fois :
//
// git remote -v
//
// Résultat attendu :
//
// origin https://github.com/Sabri-ben/technoweb-examen.git (fetch)
// origin https://github.com/Sabri-ben/technoweb-examen.git (push)
//
// Si je vois encore BLOG, je ne fais pas le push.
//
// Si tout est correct :
//
// git push -u origin main
//
// Mon ordinateur connaît probablement déjà
// mon compte GitHub grâce au projet MonBlog.
//
// Si GitHub me demande de me connecter,
// utiliser mon compte Sabri-ben.
//
// Ensuite, aller sur :
//
// https://github.com/Sabri-ben/technoweb-examen
//
// Vérifier que mon travail est bien présent.
//
// Vérifier que .env est absent.
// Vérifier que .env.example est présent.
//
// ==================================================
// ÉTAPE 6 — VÉRIFIER GITHUB ACTIONS
// ==================================================
//
// MÉTHODE DU PROFESSEUR : PHASE 1 (CI).
//
// Aller sur GitHub.
//
// Ouvrir mon dépôt technoweb-examen.
//
// Cliquer sur Actions.
//
// Attendre que le workflow CI soit vert.
//
// Si nécessaire, cliquer sur Run workflow.
//
// GitHub Actions va automatiquement :
//
// 1. Récupérer mon code.
// 2. Installer les dépendances.
// 3. Vérifier lint et typecheck.
// 4. Construire mon image Docker.
// 5. Publier mon image dans GHCR.
//
// Cette image est enregistrée dans GHCR.
//
// Son nom :
//
// ghcr.io/sabri-ben/technoweb-examen:latest
//
// Vérifier que l'image existe dans Packages.
//
// JE N'AI PAS BESOIN DE CONSTRUIRE
// CETTE IMAGE MANUELLEMENT SUR LA VM.
//
// Si GitHub Actions est rouge :
//
// Cliquer sur le workflow.
// Consulter les logs.
// Corriger l'erreur dans VS Code.
// Faire un nouveau commit et un nouveau push.
//
// Si GitHub Actions est vert et l'image disponible :
//
// JE PEUX PASSER AU DÉPLOIEMENT SUR LA VM.
//
// ==================================================

//
// ==================================================
// ÉTAPE 7 — RÉCUPÉRER MON PROJET SUR LA VM
// ==================================================
//
// Ouvrir PuTTY.
//
// Host : pat.infolab.ecam.be
// Port : port SSH donné par le professeur.
// Username : student-admin
// Password : mot de passe de la VM.
//
// UNE FOIS CONNECTÉ, ÉCRIRE :
//
// cd ~
//
// git clone https://github.com/Sabri-ben/technoweb-examen.git
//
// cd technoweb-examen
//
// pwd
// ls
//
// IMPORTANT :
//
// Le nom dans git clone doit correspondre
// exactement au nom du dépôt GitHub.
//
// Exemple avec MonBlog :
//
// git clone https://github.com/Sabri-ben/BLOG.git
// cd BLOG
//
// Linux distingue les majuscules et minuscules.
//
// Si le dépôt est privé, utiliser un token GitHub
// autorisé à lire le dépôt ou une clé SSH.
//
// Si le projet existe déjà sur la VM :
//
// cd ~/technoweb-examen
// git pull origin main
//
// ==================================================
// ÉTAPE 8 — CONFIGURER LE .ENV SUR LA VM
// ==================================================
//
// TOUJOURS DANS PUTTY, DANS LE DOSSIER DU PROJET.
//
// Pourquoi créer .env ?
//
// Parce qu'il contient le mot de passe de PostgreSQL
// et les paramètres nécessaires au démarrage du site.
//
//
// ==================================================
// CRÉER LE FICHIER .env SUR LA VM
// ==================================================
//
// ATTENTION : cette étape se fait dans PuTTY.
//
// 1. Aller dans le dossier de mon projet :
//
// cd ~/technoweb-examen
//
// 2. Vérifier si le fichier .env existe :
//
// ls -la
//
// 3. Si je ne vois pas .env, le créer :
//
// cp .env.example .env
//
// Cette commande copie le fichier modèle .env.example
// pour créer mon fichier .env.
//
// 4. Ouvrir le fichier .env pour le modifier :
//
// nano .env
//
// Un éditeur de texte va s'ouvrir dans PuTTY.
//
// 5. Écrire DANS CET ÉDITEUR les lignes suivantes
//    (sans les //) :
//
// POSTGRES_PASSWORD=MON_MOT_DE_PASSE
// DATABASE_URL=postgresql://postgres:MON_MOT_DE_PASSE@db:5432/bibliotheque_db
// IMAGE_NAME=ghcr.io/sabri-ben/technoweb-examen
// IMAGE_TAG=latest
//
// ==================================================
// QU'EST-CE QUE JE DOIS MODIFIER ?
// ==================================================
//
// MON_MOT_DE_PASSE :
//
// Remplacer par un vrai mot de passe fort.
// Mettre le même mot de passe aux deux endroits.
// Si la base existe déjà, garder son mot de passe.
//
// bibliotheque_db :
//
// Mettre le nom de la base de données selon le sujet.
//
// Si le prof demande une agence : voyage_db
// Si le prof demande une bibliothèque : bibliotheque_db
// Si le prof demande un magasin : magasin_db
//
// Ce nom doit correspondre à docker-compose.prod.yaml.
//
// ==================================================
// QU'EST-CE QUE JE NE DOIS PAS MODIFIER ?
// ==================================================
//
// db:5432
// IMAGE_NAME=ghcr.io/sabri-ben/technoweb-examen
// IMAGE_TAG=latest
//
// Tant que je conserve le même dépôt GitHub
// et la même configuration Docker.
//
// ==================================================
// ENREGISTRER ET QUITTER NANO
// ==================================================
//
// CTRL + O
// ENTER
// CTRL + X
//
// Ensuite, dans le terminal PuTTY :
//
// chmod 600 .env
//
// C'est terminé, mon fichier .env est prêt.
//
// ==================================================

//
// CE QUE JE DOIS ADAPTER :
//
// 1. MON_MOT_DE_PASSE : mon vrai mot de passe fort.
// 2. bibliotheque_db : le nom de ma base.
//
// Si le prof demande une agence de voyages :
//
// voyage_db
//
// Si le prof demande un magasin :
//
// magasin_db
//
// Le nom doit correspondre à docker-compose.prod.yaml.
//
// Utiliser le même mot de passe dans les deux lignes.
// Si la base existe déjà, conserver son mot de passe.
//
// IMPORTANT :
//
// En local : localhost:5433
// Sur la VM : db:5432
//
// IMAGE_NAME reste identique tant que mon dépôt
// GitHub s'appelle technoweb-examen.
//
// Pour enregistrer :
//
// CTRL + O
// ENTER
// CTRL + X
//
// chmod 600 .env
//
// Cette configuration se fait normalement une fois.
//
// ==================================================
// ÉTAPE 9 — DÉPLOYER COMME LE PROFESSEUR
// ==================================================
//
// TOUJOURS DANS PUTTY.
//
// Vérifier que je suis dans le bon dossier :
//
// pwd
// ls
//
// Je dois voir mon fichier docker-compose.prod.yaml.
//
// Vérifier que le réseau monblog_backend existe :
//
// docker network ls
//
// 1. Récupérer l'application construite par GitHub :
//
// docker compose -f docker-compose.prod.yaml pull app
//
// 2. Démarrer l'application et PostgreSQL :
//
// docker compose -f docker-compose.prod.yaml up -d --remove-orphans
//
// ==================================================
// 3. VÉRIFIER QUE LES CONTENEURS FONCTIONNENT
// ==================================================
//
// Toujours dans PuTTY, dans technoweb-examen.
//
// Exécuter :
//
// docker compose -f docker-compose.prod.yaml ps
//
// Cette commande permet de vérifier que :
//
// - app : mon site Next.js fonctionne.
// - db  : ma base de données PostgreSQL fonctionne.
//
// RÉSULTAT ATTENDU :
//
// app : Up
// db  : Up (healthy)
//
// Si les deux fonctionnent, passer à l'étape 4.
//
// Si app ne fonctionne pas, consulter les erreurs :
//
// docker compose -f docker-compose.prod.yaml logs --tail=30 app
//
// ==================================================
// 4. VÉRIFIER QUE MON SITE RÉPOND SUR LA VM
// ==================================================
//
// Exécuter dans PuTTY :
//
// curl -i http://127.0.0.1:3002/api/health
//
// Cette commande vérifie que mon application
// répond correctement sur la VM.
//
// 127.0.0.1   = adresse locale de ma VM.
// 3002        = port de mon application sur la VM.
// /api/health = route de vérification du site.
//
// RÉSULTAT ATTENDU :
//
// HTTP/1.1 200 OK
//
// Si j'obtiens 200 OK :
//
// Mon application répond correctement.
// Je peux passer à la configuration de Nginx.
//
// Si j'obtiens une erreur :
//
// Vérifier les conteneurs, les logs et le port.
//
// ==================================================
// DOIS-JE MODIFIER CETTE COMMANDE SELON LE SUJET ?
// ==================================================
//
// NON, si je conserve le port 3002 et /api/health.
//
// Bibliothèque, magasin ou agence de voyages :
// la commande reste identique.
//
// ==================================================

//
// Résultat attendu : HTTP 200.
//
// 5. Vérifier les logs :
//
// docker compose -f docker-compose.prod.yaml logs --tail=30 app
//
// ==================================================
// SI JE RENCONTRE UNE ERREUR
// ==================================================
//
// ERREUR 1 : Invalid username or token
//
// Vérifier le nom du dépôt GitHub.
//
// Exemple : BLOG et non technoweb-BLOG.
//
// Si le dépôt est privé, utiliser un token
// ou une clé SSH, pas le mot de passe GitHub.
//
// --------------------------------------------------
//
// ERREUR 2 : No such file or directory
//
// Vérifier le dossier dans lequel je me trouve :
//
// pwd
// ls
//
// Si nécessaire :
//
// cd ~/technoweb-examen
//
// Vérifier également le nom du fichier Compose :
//
// docker-compose.prod.yaml
// OU
// docker-compose.prod.yml
//
// Utiliser le nom exact dans les commandes.
//
// --------------------------------------------------
//
// ERREUR 3 : denied pendant docker compose pull app
//
// Vérifier que l'image existe sur GitHub Packages.
//
// Si l'image est privée :
//
// docker login ghcr.io -u Sabri-ben
//
// Utiliser un token GitHub avec read:packages.
//
// Si l'image est publique, pas besoin de connexion.
//
// --------------------------------------------------
//
// ERREUR 4 : L'application ne démarre pas
//
// docker compose -f docker-compose.prod.yaml logs --tail=30 app
//
// Vérifier .env, PostgreSQL et les migrations.
//
// ==================================================
// ÉTAPE SUIVANTE — CONFIGURER NGINX
// ==================================================
//
// Une fois que l'application fonctionne sur la VM,
// modifier Nginx pour afficher le nouveau site
// à la place de MonBlog.
//
// Ne pas modifier Nginx avant que le nouveau
// projet fonctionne correctement.
//
// ==================================================

//
// ==================================================
// ÉTAPE 10 — MODIFIER NGINX
// ==================================================
//
// MonBlog est déjà installé sur la VM.
//
// Je dois afficher mon nouveau projet à la place.
//
// Dans PuTTY :
//
// cd ~/monblog
// cat nginx.conf
// cp nginx.conf nginx.conf.bak
// nano nginx.conf
//
// Dans les blocs HTTP et HTTPS, remplacer :
//
// proxy_pass http://app:3000;
//
// PAR :
//
// proxy_pass http://monvoyage-app:3000;
//
// Même si mon site devient une bibliothèque,
// je peux conserver monvoyage-app comme alias.
//
// Si j'ai changé l'alias en bibliotheque-app
// dans docker-compose.prod.yaml, je dois écrire :
//
// proxy_pass http://bibliotheque-app:3000;
//
// IMPORTANT : les deux alias doivent correspondre.
//
// CTRL + O > ENTER > CTRL + X
//
// Vérifier le nom du conteneur avec docker ps.
//
// docker exec monblog-nginx-1 nginx -t
//
// Si le test réussit :
//
// docker exec monblog-nginx-1 nginx -s reload
//
// Sinon, restaurer :
//
// cp nginx.conf.bak nginx.conf
//
// Ne pas supprimer MonBlog.
//
// ==================================================
// ÉTAPE 11 — TESTER ET PROUVER QUE LA VM FONCTIONNE
// ==================================================
//
// Dans PuTTY :
//
// hostname
// cd ~/technoweb-examen
// docker compose -f docker-compose.prod.yaml ps
// curl -i http://127.0.0.1:3002/api/health
//
// Résultat attendu : HTTP 200.
//
// Dans le navigateur :
//
// http://pat.infolab.ecam.be:60827
//
// Ou :
//
// https://pat.infolab.ecam.be:64327
//
// Vérifier que le nouveau site s'affiche.
//
// Tester le CRUD.
//
// ==================================================
// ÉTAPE 12 — REMETTRE LE TRAVAIL AU PROF
// ==================================================
//
// Lien GitHub :
//
// https://github.com/Sabri-ben/technoweb-examen
//
// Lien du site sur la VM :
//
// http://pat.infolab.ecam.be:60827
//
// Donner accès au professeur si le dépôt est privé.
//
// ==================================================
// SI JE CORRIGE MON CODE APRÈS LE DÉPLOIEMENT
// ==================================================
//
// Dans VS Code :
//
// git add .
// git status
// git diff --cached
// git commit -m "Correction"
// git push
//
// Attendre GitHub Actions vert.
//
// Dans PuTTY :
//
// cd ~/technoweb-examen
// git pull origin main
// docker compose -f docker-compose.prod.yaml pull app
// docker compose -f docker-compose.prod.yaml up -d --remove-orphans
//
// Actualiser le navigateur et tester.
//
// ==================================================

// ==================================================
// SUPPRESSION DES FICHIERS INUTILES — MONVOYAGE
// ==================================================
//
// ÉTAPE 1 — VÉRIFIER LE DOSSIER DU PROJET
//
// Dans le terminal VS Code :
//
// Get-Location
//
// Je dois être dans ma COPIE du projet.
// Ne jamais supprimer les fichiers du MonVoyage original.
//
// ==================================================
// ÉTAPE 2 — SUPPRIMER L'AUTHENTIFICATION
// ==================================================
//
// Si le prof ne demande pas de connexion
// ni d'inscription, supprimer dans le terminal :
//
// Remove-Item -Recurse -Force .\app\login
// Remove-Item -Recurse -Force .\app\register
//
// Remove-Item .\lib\auth.ts
// Remove-Item .\lib\session.ts
//
// Dans les fichiers conservés, supprimer les imports
// et les appels liés à :
//
// getCurrentUser
// requireUser
// getSessionUser
// logoutUser
//
// Vérifier principalement :
//
// components/Header.tsx
// app/page.tsx
// app/voyages/actions.ts
// app/voyages/new/page.tsx
// app/voyages/[id]/page.tsx
// app/voyages/[id]/edit/page.tsx
//
// Supprimer également les boutons :
// Connexion, Inscription et Déconnexion.
//
// ==================================================
// ÉTAPE 3 — SUPPRIMER LES RÉSERVATIONS
// ==================================================
//
// Si le prof ne demande pas de réservations :
//
// Remove-Item -Recurse -Force .\app\reservations
//
// Supprimer également les liens, boutons et imports
// liés aux réservations dans les fichiers conservés.
//
// ==================================================
// ÉTAPE 4 — SUPPRIMER LA RECHERCHE
// ==================================================
//
// Si le prof ne demande pas de recherche :
//
// Remove-Item .\components\SearchBar.tsx
// Remove-Item .\lib\search.ts
//
// Dans app/page.tsx :
// Supprimer les imports et les filtres de recherche.
//
// ==================================================
// ÉTAPE 5 — SUPPRIMER LES COMPOSANTS DES VOYAGES
// ==================================================
//
// Si le nouveau sujet est une bibliothèque :
//
// Remove-Item .\components\GuestFields.tsx
// Remove-Item .\components\GuestSummary.tsx
// Remove-Item .\components\TripError.tsx
// Remove-Item .\components\Hero.tsx
// Remove-Item .\lib\travel.ts
//
// Exécuter uniquement si les fichiers existent
// et ne sont plus nécessaires.
//
// ==================================================
// ÉTAPE 6 — SUPPRIMER LES ANCIENNES TABLES
// ==================================================
//
// Ouvrir db/schema.ts dans VS Code.
//
// Supprimer les anciennes tables :
//
// reservationsTable
// sessionsTable
// usersTable
// tripsTable
//
// Pour Ma Bibliothèque, remplacer tout le contenu
// de schema.ts par :
//
// import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
//
// export const booksTable = pgTable("books", {
//   id: serial().primaryKey(),
//   title: text().notNull(),
//   author: text().notNull(),
//   summary: text().notNull(),
//   createdAt: timestamp().defaultNow().notNull(),
// });
//
// ==================================================
// ÉTAPE 7 — RENOMMER AU LIEU DE SUPPRIMER
// ==================================================
//
// Ces fichiers sont importants pour le CRUD.
// Je les renomme et j'adapte leur contenu.
//
// Dans le terminal :
//
// Rename-Item .\app\voyages books
// Rename-Item .\components\TripForm.tsx BookForm.tsx
// Rename-Item .\components\TripCard.tsx BookCard.tsx
//
// Si la liste des livres est dans app/page.tsx,
// je peux supprimer l'ancienne page de liste :
//
// Remove-Item -LiteralPath '.\app\books\page.tsx'
//
// Ne pas supprimer les autres pages de books.
//
// ==================================================
// ÉTAPE 8 — LES FICHIERS À NE PAS SUPPRIMER
// ==================================================
//
// app/page.tsx
// app/layout.tsx
// app/globals.css
// app/api/health/route.ts
//
// app/books/actions.ts
// app/books/new/page.tsx
// app/books/[id]/page.tsx
// app/books/[id]/edit/page.tsx
//
// components/Header.tsx
// components/Footer.tsx
// components/Button.tsx
// components/BookForm.tsx
// components/BookCard.tsx
//
// db/index.ts
// db/schema.ts
//
// Dockerfile
// docker-compose.yaml
// docker-compose.prod.yaml
// docker-entrypoint.sh
// drizzle.config.ts
//
// package.json
// package-lock.json
// tsconfig.json
// next.config.ts
// .gitignore
// .dockerignore
// README.md
//
// Conserver également :
//
// scripts/
// .github/
// drizzle/ (jusqu'à l'étape des migrations)
//
// Créer .env et .env.example s'ils sont absents.
//
// ==================================================
// ÉTAPE 9 — SUPPRIMER LES ANCIENNES MIGRATIONS
// ==================================================
//
// ATTENTION : uniquement dans la copie du projet
// destinée à une nouvelle base de données vide.
//
// Vérifier d'abord le dossier :
//
// Get-Location
//
// Supprimer les anciennes migrations :
//
// Remove-Item -Recurse -Force .\drizzle
//
// Générer les nouvelles migrations :
//
// npx drizzle-kit generate
//
// Après avoir adapté Docker Compose et .env :
//
// docker compose up -d db adminer
// docker compose ps
//
// Attendre que PostgreSQL soit healthy.
//
// npx drizzle-kit migrate
//
// Ne jamais faire cette réinitialisation sur
// la base existante de MonVoyage.
//
// ==================================================
// ÉTAPE 10 — VÉRIFIER LES ANCIENNES RÉFÉRENCES
// ==================================================
//
// Dans VS Code : CTRL + SHIFT + F
//
// Rechercher successivement :
//
// MonVoyage
// tripsTable
// TripForm
// TripCard
// createTrip
// updateTrip
// deleteTrip
// usersTable
// sessionsTable
// reservationsTable
// getCurrentUser
// requireUser
// /voyages
// /login
// /register
// /reservations
// voyage_db
//
// Supprimer ou remplacer les références restantes.
//
// ==================================================
// ÉTAPE 11 — VÉRIFIER QUE TOUT FONCTIONNE
// ==================================================
//
// Après avoir adapté tous les fichiers conservés :
//
// npx tsc --noEmit
// npm run lint
// npx prettier --write .
// npx prettier --check .
//
// Si TypeScript affiche une erreur d'import,
// c'est probablement une référence vers un fichier
// que j'ai supprimé ou renommé.
//
// Corriger cette référence dans le fichier indiqué.
//
// ==================================================

// ==================================================
// VÉRIFICATIONS FINALES — ÉVITER L'ÉCHEC IMMÉDIAT
// ET LA PERTE DE 4 POINTS
// ==================================================
//
// Toutes les commandes suivantes sont à exécuter
// dans le terminal VS Code (PowerShell),
// sauf la dernière partie concernant la VM.
//
// ==================================================
// 1. VÉRIFIER QUE JE SUIS DANS LE BON PROJET
// ==================================================
//
// Get-Location
//
// Résultat attendu :
// C:\Users\sabri\technoweb-examen
//
// ==================================================
// 2. VÉRIFIER LA SÉCURITÉ DU .ENV
// ==================================================
//
// Test-Path .env
//
// Résultat attendu : True
//
// Test-Path .env.example
//
// Résultat attendu : True
//
// git check-ignore .env
//
// Résultat attendu : .env
//
// git ls-files -- .env
//
// Résultat attendu : RIEN
//
// git log --all -- .env
//
// Résultat attendu : RIEN
//
// Si .env est présent dans Git ou son historique :
// ÉCHEC IMMÉDIAT.
//
// Vérifier aussi qu'aucun vrai mot de passe
// n'est présent dans :
//
// - .env.example
// - docker-compose.yaml
// - docker-compose.prod.yaml
// - drizzle.config.ts
// - le code source
// - l'historique Git
//
// Les mots de passe doivent venir des variables
// d'environnement et non être écrits dans le code.
//
// ==================================================
// 3. VÉRIFIER LES COMMANDES INTERDITES
// ==================================================
//
// Copier cette commande dans PowerShell :
//
// Get-ChildItem app,components,lib,db -Recurse -File | Select-String -Pattern 'use client|useState|useEffect|useActionState|useFormStatus|useReducer|useRef|useMemo|useCallback|useContext|dangerouslySetInnerHTML|sql\.raw|NEXT_PUBLIC_|db\.query|onClick|onChange'
//
// Résultat idéal : RIEN.
//
// SI JE TROUVE :
//
// "use client" ou un hook React :
// --> PERTE DE 4 POINTS.
//
// dangerouslySetInnerHTML :
// --> ÉCHEC IMMÉDIAT.
//
// sql.raw ou injection SQL par concaténation :
// --> ÉCHEC IMMÉDIAT.
//
// Un secret dans NEXT_PUBLIC_ :
// --> ÉCHEC IMMÉDIAT.
//
// db.query :
// --> API interdite par le professeur.
//
// onClick ou onChange :
// --> Gestionnaires interdits par le professeur.
//
// ATTENTION : cette recherche est un premier contrôle.
// Vérifier également le code manuellement.
//
// ==================================================
// 4. VÉRIFIER PRETTIER
// ==================================================
//
// npx prettier --check .
//
// Résultat attendu :
// All matched files use Prettier code style!
//
// Si Prettier échoue :
// --> PERTE DE 4 POINTS.
//
// COMMENT CORRIGER ?
//
// npx prettier --write .
// npx prettier --check .
//
// ==================================================
// 5. VÉRIFIER TYPESCRIPT ET ESLINT
// ==================================================
//
// npx tsc --noEmit
// npm run lint
//
// Résultat attendu : aucune erreur.
//
// Si une erreur apparaît, la corriger avant
// de construire l'application Docker.
//
// ==================================================
// 6. VÉRIFIER LES ACTIONS CRUD
// ==================================================
//
// Aller dans app/books/actions.ts
// ou app/voyages/actions.ts selon le sujet.
//
// Vérifier :
//
// "use server"
//
// Création     : db.insert()
// Modification : db.update()
// Suppression  : db.delete()
// Lecture      : db.select()
//
// Vérifier revalidatePath() après chaque mutation.
//
// La modification et la suppression doivent
// passer par des Server Actions et des formulaires.
//
// JAMAIS modifier ou supprimer via une requête GET.
//
// Sinon : ÉCHEC IMMÉDIAT.
//
// ==================================================
// 7. VÉRIFIER LA SÉCURITÉ DE POSTGRESQL
// ==================================================
//
// Ouvrir docker-compose.yaml
// et docker-compose.prod.yaml.
//
// MAUVAIS :
//
// ports:
//   - "5432:5432"
//
// PostgreSQL est exposé publiquement.
// --> ÉCHEC IMMÉDIAT.
//
// CORRECT EN LOCAL :
//
// ports:
//   - "127.0.0.1:5433:5432"
//
// CORRECT EN PRODUCTION :
//
// Ne pas publier le port de PostgreSQL.
//
// Vérifier les conteneurs :
//
// docker compose ps
//
// ==================================================
// 8. VÉRIFIER QUE DOCKER FONCTIONNE
// ==================================================
//
// docker compose up --build -d
//
// docker compose ps
//
// docker compose logs --tail=50 app
//
// Résultat attendu :
//
// - Construction Docker réussie.
// - PostgreSQL healthy.
// - Application démarrée.
// - Next.js Ready.
// - Aucune erreur de migration.
//
// Si Docker ne construit pas ou ne démarre pas :
// --> ÉCHEC IMMÉDIAT.
//
// ==================================================
// 9. TESTER LE CRUD DANS LE NAVIGATEUR
// ==================================================
//
// Pour MonVoyage avec notre configuration Docker :
//
// http://localhost:3002
//
// Tester obligatoirement :
//
// 1. Ajouter un élément.
// 2. Vérifier son apparition dans la liste.
// 3. Consulter son détail.
// 4. Modifier l'élément.
// 5. Vérifier que la modification est visible.
// 6. Actualiser la page.
// 7. Supprimer l'élément.
//
// Si PostgreSQL ne permet pas de lire ou écrire :
// --> ÉCHEC IMMÉDIAT.
//
// ==================================================
// 10. DERNIÈRE VÉRIFICATION AVANT GIT PUSH
// ==================================================
//
// git add .
// git status
// git diff --cached
//
// Vérifier qu'aucun fichier .env ni aucun secret
// ne sera envoyé sur GitHub.
//
// git commit -m "Projet examen final"
//
// git push -u origin main
//
// Vérifier que GitHub Actions est vert.
//
// ==================================================
// 11. VÉRIFIER LE DÉPLOIEMENT SUR LA VM
// ==================================================
//
// CETTE PARTIE SE FAIT DANS PUTTY.
//
// cd ~/technoweb-examen
//
// docker compose -f docker-compose.prod.yaml ps
//
// docker compose -f docker-compose.prod.yaml logs --tail=30 app
//
// curl -i http://127.0.0.1:3002/api/health
//
// Résultat attendu : HTTP 200 OK.
//
// Adapter le dossier, le port et le nom du fichier
// si ma configuration finale est différente.
//
// Ensuite, ouvrir le lien public dans le navigateur :
//
// http://pat.infolab.ecam.be:60827
//
// Vérifier que c'est bien mon nouveau projet
// et non mon ancien MonBlog.
//
// Refaire les tests CRUD sur le lien public.
//
// Si l'application est inaccessible :
// --> ÉCHEC IMMÉDIAT.
//
// ==================================================
// SI TOUT EST BON : JE PEUX RENDRE MON PROJET
// ==================================================

// ==================================================
// SUPPRESSION DES FICHIERS INUTILES — MONVOYAGE
// ==================================================
//
// ÉTAPE 1 — VÉRIFIER LE DOSSIER DU PROJET
//
// Dans le terminal VS Code :
//
// Get-Location
//
// Je dois être dans ma COPIE du projet.
// Ne jamais supprimer les fichiers du MonVoyage original.
//
// ==================================================
// ÉTAPE 2 — SUPPRIMER L'AUTHENTIFICATION
// ==================================================
//
// Si le prof ne demande pas de connexion
// ni d'inscription, supprimer dans le terminal :
//
// Remove-Item -Recurse -Force .\app\login
// Remove-Item -Recurse -Force .\app\register
//
// Remove-Item .\lib\auth.ts
// Remove-Item .\lib\session.ts
//
// Dans les fichiers conservés, supprimer les imports
// et les appels liés à :
//
// getCurrentUser
// requireUser
// getSessionUser
// logoutUser
//
// Vérifier principalement :
//
// components/Header.tsx
// app/page.tsx
// app/voyages/actions.ts
// app/voyages/new/page.tsx
// app/voyages/[id]/page.tsx
// app/voyages/[id]/edit/page.tsx
//
// Supprimer également les boutons :
// Connexion, Inscription et Déconnexion.
//
// ==================================================
// ÉTAPE 3 — SUPPRIMER LES RÉSERVATIONS
// ==================================================
//
// Si le prof ne demande pas de réservations :
//
// Remove-Item -Recurse -Force .\app\reservations
//
// Supprimer également les liens, boutons et imports
// liés aux réservations dans les fichiers conservés.
//
// ==================================================
// ÉTAPE 4 — SUPPRIMER LA RECHERCHE
// ==================================================
//
// Si le prof ne demande pas de recherche :
//
// Remove-Item .\components\SearchBar.tsx
// Remove-Item .\lib\search.ts
//
// Dans app/page.tsx :
// Supprimer les imports et les filtres de recherche.
//
// ==================================================
// ÉTAPE 5 — SUPPRIMER LES COMPOSANTS DES VOYAGES
// ==================================================
//
// Si le nouveau sujet est une bibliothèque :
//
// Remove-Item .\components\GuestFields.tsx
// Remove-Item .\components\GuestSummary.tsx
// Remove-Item .\components\TripError.tsx
// Remove-Item .\components\Hero.tsx
// Remove-Item .\lib\travel.ts
//
// Exécuter uniquement si les fichiers existent
// et ne sont plus nécessaires.
//
// ==================================================
// ÉTAPE 6 — SUPPRIMER LES ANCIENNES TABLES
// ==================================================
//
// Ouvrir db/schema.ts dans VS Code.
//
// Supprimer les anciennes tables :
//
// reservationsTable
// sessionsTable
// usersTable
// tripsTable
//
// Pour Ma Bibliothèque, remplacer tout le contenu
// de schema.ts par :
//
// import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
//
// export const booksTable = pgTable("books", {
//   id: serial().primaryKey(),
//   title: text().notNull(),
//   author: text().notNull(),
//   summary: text().notNull(),
//   createdAt: timestamp().defaultNow().notNull(),
// });
//
// ==================================================
// ÉTAPE 7 — RENOMMER AU LIEU DE SUPPRIMER
// ==================================================
//
// Ces fichiers sont importants pour le CRUD.
// Je les renomme et j'adapte leur contenu.
//
// Dans le terminal :
//
// Rename-Item .\app\voyages books
// Rename-Item .\components\TripForm.tsx BookForm.tsx
// Rename-Item .\components\TripCard.tsx BookCard.tsx
//
// Si la liste des livres est dans app/page.tsx,
// je peux supprimer l'ancienne page de liste :
//
// Remove-Item -LiteralPath '.\app\books\page.tsx'
//
// Ne pas supprimer les autres pages de books.
//
// ==================================================
// ÉTAPE 8 — LES FICHIERS À NE PAS SUPPRIMER
// ==================================================
//
// app/page.tsx
// app/layout.tsx
// app/globals.css
// app/api/health/route.ts
//
// app/books/actions.ts
// app/books/new/page.tsx
// app/books/[id]/page.tsx
// app/books/[id]/edit/page.tsx
//
// components/Header.tsx
// components/Footer.tsx
// components/Button.tsx
// components/BookForm.tsx
// components/BookCard.tsx
//
// db/index.ts
// db/schema.ts
//
// Dockerfile
// docker-compose.yaml
// docker-compose.prod.yaml
// docker-entrypoint.sh
// drizzle.config.ts
//
// package.json
// package-lock.json
// tsconfig.json
// next.config.ts
// .gitignore
// .dockerignore
// README.md
//
// Conserver également :
//
// scripts/
// .github/
// drizzle/ (jusqu'à l'étape des migrations)
//
// Créer .env et .env.example s'ils sont absents.
//
// ==================================================
// ÉTAPE 9 — SUPPRIMER LES ANCIENNES MIGRATIONS
// ==================================================
//
// ATTENTION : uniquement dans la copie du projet
// destinée à une nouvelle base de données vide.
//
// Vérifier d'abord le dossier :
//
// Get-Location
//
// Supprimer les anciennes migrations :
//
// Remove-Item -Recurse -Force .\drizzle
//
// Générer les nouvelles migrations :
//
// npx drizzle-kit generate
//
// Après avoir adapté Docker Compose et .env :
//
// docker compose up -d db adminer
// docker compose ps
//
// Attendre que PostgreSQL soit healthy.
//
// npx drizzle-kit migrate
//
// Ne jamais faire cette réinitialisation sur
// la base existante de MonVoyage.
//
// ==================================================
// ÉTAPE 10 — VÉRIFIER LES ANCIENNES RÉFÉRENCES
// ==================================================
//
// Dans VS Code : CTRL + SHIFT + F
//
// Rechercher successivement :
//
// MonVoyage
// tripsTable
// TripForm
// TripCard
// createTrip
// updateTrip
// deleteTrip
// usersTable
// sessionsTable
// reservationsTable
// getCurrentUser
// requireUser
// /voyages
// /login
// /register
// /reservations
// voyage_db
//
// Supprimer ou remplacer les références restantes.
//
// ==================================================
// ÉTAPE 11 — VÉRIFIER QUE TOUT FONCTIONNE
// ==================================================
//
// Après avoir adapté tous les fichiers conservés :
//
// npx tsc --noEmit
// npm run lint
// npx prettier --write .
// npx prettier --check .
//
// Si TypeScript affiche une erreur d'import,
// c'est probablement une référence vers un fichier
// que j'ai supprimé ou renommé.
//
// Corriger cette référence dans le fichier indiqué.
//
// ==================================================

// ==================================================
// NETTOYAGE DU PROJET
// ==================================================
//
// 1. VÉRIFIER DANS QUEL PROJET JE ME TROUVE
//
// Dans le terminal VS Code :
//
// Get-Location
//
// Vérifier que je suis dans le projet de l'examen.
// Ne pas supprimer les fichiers de mon projet original.
//
// ==================================================
// 2. SI LE PROF NE DEMANDE PAS D'AUTHENTIFICATION
// ==================================================
//
// Je peux supprimer les dossiers suivants :
//
// app/login/
// app/register/
//
// Ainsi que les fichiers :
//
// lib/auth.ts
// lib/session.ts
//
// Dans db/schema.ts, supprimer les tables inutiles :
//
// usersTable
// sessionsTable
//
// Dans Header.tsx, actions.ts et les pages :
//
// Supprimer les imports et appels liés à :
//
// getCurrentUser
// requireUser
// logoutUser
//
// ==================================================
// 3. SI LE PROF NE DEMANDE PAS DE RÉSERVATIONS
// ==================================================
//
// Supprimer :
//
// app/reservations/
//
// Dans db/schema.ts :
//
// Supprimer reservationsTable.
//
// Supprimer également les imports et les liens
// vers les réservations dans les autres fichiers.
//
// ==================================================
// 4. SI LE PROF NE DEMANDE PAS DE RECHERCHE
// ==================================================
//
// Je peux supprimer, s'ils ne sont plus utilisés :
//
// components/SearchBar.tsx
// lib/search.ts
//
// Dans app/page.tsx :
//
// Supprimer les imports liés à la recherche.
// Supprimer searchParams et les filtres inutiles.
//
// Conserver db.select() pour afficher les éléments.
//
// ==================================================
// 5. SUPPRIMER LES COMPOSANTS DE L'ANCIEN SUJET
// ==================================================
//
// Exemple : passer de MonVoyage à Ma Bibliothèque.
//
// Supprimer, s'ils ne sont plus utilisés :
//
// components/GuestFields.tsx
// components/GuestSummary.tsx
// components/TripError.tsx
// components/Hero.tsx
// lib/travel.ts
//
// ATTENTION :
//
// TripForm.tsx --> Renommer en BookForm.tsx.
// TripCard.tsx --> Renommer en BookCard.tsx.
// app/voyages  --> Renommer en app/books.
//
// Ces fichiers doivent être adaptés et non supprimés.
//
// ==================================================
// 6. COMMENT SUPPRIMER UN FICHIER ?
// ==================================================
//
// Dans l'explorateur de VS Code :
//
// 1. Clic droit sur le fichier ou dossier.
// 2. Cliquer sur Delete.
// 3. Confirmer la suppression.
//
// Avant de supprimer un fichier, vérifier qu'il
// n'est plus utilisé dans un autre fichier.
//
// ==================================================
// 7. LES FICHIERS À CONSERVER ABSOLUMENT
// ==================================================
//
// db/schema.ts
// db/index.ts
// app/page.tsx
// app/layout.tsx
// app/globals.css
// app/api/health/route.ts
//
// components/Header.tsx
// components/Footer.tsx
// components/Button.tsx
//
// Dockerfile
// docker-compose.yaml
// docker-compose.prod.yaml
// docker-entrypoint.sh
// drizzle.config.ts
// package.json
// package-lock.json
// tsconfig.json
// next.config.ts
// .gitignore
// .dockerignore
// .env
// .env.example
// README.md
//
// Conserver également les dossiers :
//
// scripts/
// .github/
// drizzle/
//
// Ne réinitialiser drizzle que dans une copie
// destinée à une nouvelle base de données vide.
//
// ==================================================
// 8. RECHERCHER LES ANCIENS NOMS
// ==================================================
//
// Dans VS Code : CTRL + SHIFT + F
//
// Si le sujet est une bibliothèque, rechercher :
//
// MonVoyage
// tripsTable
// TripForm
// TripCard
// voyages
// voyage_db
// reservationsTable
// requireUser
//
// Modifier ou supprimer les occurrences inutiles.
//
// Vérifier aussi README.md et les fichiers Docker.
//
// Ne pas faire un remplacement global aveuglément.
//
// ==================================================
// 9. VÉRIFIER QUE JE N'AI RIEN CASSÉ
// ==================================================
//
// Dans le terminal :
//
// npx tsc --noEmit
// npm run lint
// npx prettier --write .
// npx prettier --check .
//
// Si une erreur "Module not found" apparaît :
//
// Un fichier supprimé est encore importé ailleurs.
// Aller dans le fichier indiqué et corriger l'import.
//
// Ensuite, vérifier les migrations et tester le site.
//
// ==================================================
// RÉSUMÉ
// ==================================================
//
// Fonctionnalité demandée     --> Conserver et adapter.
// Fonctionnalité non demandée --> Supprimer.
// Composant réutilisable      --> Conserver.
// Configuration technique     --> Conserver et adapter.
//
// Ne jamais supprimer un fichier sans vérifier
// son utilité et ses dépendances.
//
// ==================================================

// ==================================================
// 1. SUPPRIMER LES PAGES DE CONNEXION ET INSCRIPTION
// ==================================================
//
// Dans VS Code, clic droit > Delete :
//
// app/login/
// app/register/
//
// ==================================================
// 2. MODIFIER components/Header.tsx
// ==================================================
//
// Supprimer les imports liés à :
//
// getCurrentUser
// logoutUser
//
// Supprimer :
//
// const user = await getCurrentUser()
//
// Supprimer les boutons et liens :
//
// Connexion
// Inscription
// Déconnexion
//
// Supprimer les conditions liées à user.
//
// Si aucun await ne reste, remplacer :
//
// export default async function Header()
//
// PAR :
//
// export default function Header()
//
// ==================================================
// 3. MODIFIER app/voyages/actions.ts
// ==================================================
//
// Supprimer l'import de requireUser.
//
// Supprimer dans les fonctions createTrip,
// updateTrip et deleteTrip :
//
// await requireUser()
//
// Si une variable user est utilisée,
// adapter également la logique correspondante.
//
// Conserver les opérations CRUD :
//
// db.insert()
// db.update()
// db.delete()
// revalidatePath()
// redirect()
//
// ==================================================
// 4. MODIFIER LES PAGES PROTÉGÉES
// ==================================================
//
// Vérifier les fichiers :
//
// app/page.tsx
// app/voyages/page.tsx
// app/voyages/new/page.tsx
// app/voyages/[id]/page.tsx
// app/voyages/[id]/edit/page.tsx
//
// Supprimer, lorsqu'ils sont présents :
//
// await requireUser()
// const user = await getCurrentUser()
//
// Supprimer également leurs imports.
//
// Supprimer les conditions qui empêchent
// un utilisateur non connecté d'ajouter,
// de modifier ou de supprimer un voyage.
//
// Conserver async si la page utilise await db.select().
//
// ==================================================
// 5. RETIRER LES RÉSERVATIONS LIÉES AUX UTILISATEURS
// ==================================================
//
// Dans MonVoyage, les réservations dépendent
// des utilisateurs connectés.
//
// Si le prof ne demande pas de réservations :
//
// Supprimer app/reservations/
//
// Supprimer les boutons de réservation
// et les liens "Mes réservations".
//
// Supprimer les imports liés à reservationsTable.
//
// Si le prof demande des réservations sans connexion,
// il faut adapter leur fonctionnement, pas les supprimer.
//
// ==================================================
// 6. MODIFIER db/schema.ts
// ==================================================
//
// Si aucune réservation ni authentification
// n'est demandée, supprimer les tables :
//
// reservationsTable
// sessionsTable
// usersTable
//
// Conserver tripsTable.
//
// Supprimer également les imports Drizzle inutilisés.
//
// IMPORTANT : reservationsTable dépend de usersTable.
// Il faut donc traiter les réservations avant
// de supprimer usersTable.
//
// ==================================================
// 7. SUPPRIMER LES FICHIERS D'AUTHENTIFICATION
// ==================================================
//
// Une fois tous les imports retirés, supprimer :
//
// lib/auth.ts
// lib/session.ts
//
// ==================================================
// 8. VÉRIFIER QU'IL NE RESTE RIEN
// ==================================================
//
// CTRL + SHIFT + F dans VS Code.
//
// Rechercher successivement :
//
// requireUser
// getCurrentUser
// getSessionUser
// logoutUser
// usersTable
// sessionsTable
// /login
// /register
// passwordHash
//
// Vérifier et supprimer les références inutiles.
//
// ==================================================
// 9. METTRE À JOUR LA BASE DE DONNÉES
// ==================================================
//
// Vérifier que je suis dans le bon projet :
//
// Get-Location
//
// Générer la migration :
//
// npx drizzle-kit generate
//
// Vérifier le SQL généré avant de l'appliquer.
//
// Appliquer la migration :
//
// npx drizzle-kit migrate
//
// ATTENTION : supprimer les tables entraîne
// la perte des données qu'elles contiennent.
//
// Faire cette opération sur une copie de travail
// avec sa propre base de données.
//
// ==================================================
// 10. VÉRIFIER LE FONCTIONNEMENT
// ==================================================
//
// npx tsc --noEmit
// npm run lint
// npx prettier --write .
// npx prettier --check .
//
// Tester ensuite le site sans se connecter.
//
// Vérifier que je peux :
//
// - Afficher les voyages.
// - Ajouter un voyage.
// - Consulter un voyage.
// - Modifier un voyage.
// - Supprimer un voyage.
//
// =================================================

//Oui ! Si ton lien public fonctionne, cela signifie que ton application est accessible depuis l'extérieur de ta VM.

//Dans ton cas :
//- HTTP : http://pat.infolab.ecam.be:60827
//- HTTPS : https://pat.infolab.ecam.be:64327

// ==================================================
// PARTIE 1 — ENVOYER MON PROJET SUR GITHUB
// ==================================================
//
// ÉTAPE 1 — VÉRIFIER MON PROJET EN LOCAL
//
// Dans le terminal VS Code :
//
// Get-Location
//
// npx prettier --write .
// npx prettier --check .
// npx tsc --noEmit
// npm run lint
//
// docker compose up --build -d
// docker compose ps
//
// Vérifier que le site fonctionne dans le navigateur.
// Tester ajout, affichage, modification et suppression.
//
// ==================================================
// ÉTAPE 2 — VÉRIFIER LA SÉCURITÉ
// ==================================================
//
// Dans .gitignore, vérifier la présence de :
//
// .env
// .env.*
// !.env.example
//
// Dans .env.example :
// Laisser CHANGE_ME à la place du vrai mot de passe.
//
// Dans .env :
// Mettre le véritable mot de passe.
//
// Dans le terminal VS Code :
//
// git init
// git branch -M main
//
// git check-ignore .env
// git ls-files -- .env
// git log --all -- .env
//
// La première vérification doit afficher .env.
// Les deux suivantes doivent être vides.
//
// Ne jamais envoyer de mot de passe réel sur GitHub.
//
// ==================================================
// ÉTAPE 3 — CRÉER LE DÉPÔT GITHUB
// ==================================================
//
// Aller sur :
//
// https://github.com/new
//
// Repository name : technoweb-examen
//
// Ne pas cocher Add README.
//
// Cliquer sur Create repository.
//
// Si le dépôt existe déjà, passer cette étape.
//
// ==================================================
// ÉTAPE 4 — ENVOYER MON TRAVAIL
// ==================================================
//
// Dans le terminal VS Code :
//
// git add .
// git status
// git diff --cached
//
// Vérifier qu'aucun fichier .env ni secret
// n'est présent dans les fichiers à envoyer.
//
// git commit -m "Projet examen TechnoWeb"
//
// git remote add origin https://github.com/Sabri-ben/technoweb-examen.git
//
// SI ORIGIN EXISTE DÉJÀ, utiliser à la place :
//
// git remote set-url origin https://github.com/Sabri-ben/technoweb-examen.git
//
// Vérifier :
//
// git remote -v
//
// Envoyer le projet :
//
// git push -u origin main
//
// ==================================================
// ÉTAPE 5 — VÉRIFIER GITHUB ACTIONS
// ==================================================
//
// Aller sur GitHub.
// Ouvrir le dépôt technoweb-examen.
// Cliquer sur Actions.
//
// Attendre que le workflow CI soit VERT.
//
// Si le workflow est manuel :
// Cliquer sur Run workflow.
//
// Le workflow doit construire et publier
// l'image Docker dans GHCR.
//
// Nom attendu de l'image :
//
// ghcr.io/sabri-ben/technoweb-examen:latest
//
// Vérifier sa présence dans Packages sur GitHub.
//
// IMPORTANT :
// Le workflow .github/workflows/01-ci-build.yml
// doit bien publier l'image dans GHCR.
//
// Si l'ancien workflow 02-ci-cd-ssh.yml
// déploie automatiquement MonBlog,
// le désactiver avant le push.
//
// Pour l'examen, je privilégie le déploiement
// manuel afin de contrôler chaque étape.
//
// ==================================================
// PARTIE 2 — DÉPLOYER SUR LA MACHINE VIRTUELLE
// ==================================================
//
// ÉTAPE 6 — SE CONNECTER À PUTTY
//
// Host : pat.infolab.ecam.be
// Port : port SSH donné par le professeur.
// Username : student-admin
// Password : mot de passe de la VM.
//
// Cliquer sur Open.
//
// À partir d'ici, les commandes sont dans PuTTY,
// et NON dans le terminal VS Code.
//
// ==================================================
// ÉTAPE 7 — RÉCUPÉRER MON PROJET
// ==================================================
//
// cd ~
//
// git clone https://github.com/Sabri-ben/technoweb-examen.git
//
// cd technoweb-examen
//
// pwd
// ls -la
//
// Je dois voir docker-compose.prod.yaml.
//
// ATTENTION :
// Le nom du dépôt doit être exactement
// celui utilisé sur GitHub.
//
// Exemple pour MonBlog :
//
// git clone https://github.com/Sabri-ben/BLOG.git
// cd BLOG
//
// Si le projet existe déjà sur la VM :
//
// cd ~/technoweb-examen
// git pull origin main
//
// Ne pas refaire git clone.
//
// ==================================================
// ÉTAPE 8 — CRÉER LE .ENV SUR LA VM
// ==================================================
//
// Toujours dans PuTTY, dans le dossier du projet.
//
// ls -la
//
// Si .env n'existe pas :
//
// cp .env.example .env
//
// Ensuite :
//
// nano .env
//
// SI LE SUJET EST MONVOYAGE, mettre par exemple :
//
// POSTGRES_PASSWORD=MON_MOT_DE_PASSE
// DATABASE_URL=postgresql://postgres:MON_MOT_DE_PASSE@db:5432/voyage_db
// IMAGE_NAME=ghcr.io/sabri-ben/technoweb-examen
// IMAGE_TAG=latest
//
// ATTENTION :
//
// Remplacer MON_MOT_DE_PASSE par mon vrai mot de passe.
// Utiliser le même mot de passe aux deux endroits.
//
// Si le sujet est Ma Bibliothèque :
// voyage_db devient bibliotheque_db.
//
// Sur la VM, utiliser db:5432 et non localhost:5433
// pour la connexion de l'application à PostgreSQL.
//
// Si la base existe déjà, garder son mot de passe.
//
// Pour enregistrer dans Nano :
//
// CTRL + O
// ENTER
// CTRL + X
//
// Puis :
//
// chmod 600 .env
//
// ==================================================
// ÉTAPE 9 — VÉRIFIER DOCKER-COMPOSE.PROD.YAML
// ==================================================
//
// Ce fichier doit avoir été préparé dans VS Code
// avant l'envoi sur GitHub.
//
// Le service app doit contenir :
//
// image: ${IMAGE_NAME}:${IMAGE_TAG:-latest}
//
// Pour MonVoyage, le port prévu est :
//
// ports:
//   - "127.0.0.1:3002:3000"
//
// PostgreSQL ne doit pas avoir de port public.
//
// Le service app doit être connecté au réseau
// de la base de données ET au réseau de Nginx.
//
// Réseau externe existant sur ma VM :
//
// monblog_backend
//
// Alias de mon nouveau service app :
//
// monvoyage-app
//
// Si le sujet est Ma Bibliothèque,
// je peux utiliser bibliotheque-app à la place.
//
// Le nom de l'alias doit être identique
// dans Docker Compose et dans Nginx.
//
// Vérifier dans PuTTY :
//
// docker network ls
//
// docker compose -f docker-compose.prod.yaml config --quiet
//
// ==================================================
// ÉTAPE 10 — RÉCUPÉRER L'IMAGE DOCKER
// ==================================================
//
// Toujours dans PuTTY.
//
// docker compose -f docker-compose.prod.yaml pull app
//
// Si l'image est publique :
// Pas besoin de docker login.
//
// Si l'image est privée et que l'accès est refusé :
//
// docker login ghcr.io -u Sabri-ben
//
// Password : utiliser un token GitHub
// autorisé à lire les packages (read:packages).
//
// Ne pas utiliser le mot de passe GitHub classique.
//
// Puis recommencer :
//
// docker compose -f docker-compose.prod.yaml pull app
//
// ==================================================
// ÉTAPE 11 — DÉMARRER MON SITE
// ==================================================
//
// Dans PuTTY :
//
// docker compose -f docker-compose.prod.yaml up -d --remove-orphans
//
// Vérifier les conteneurs :
//
// docker compose -f docker-compose.prod.yaml ps
//
// Vérifier les logs :
//
// docker compose -f docker-compose.prod.yaml logs --tail=50 app
//
// Je dois avoir :
//
// db : healthy
// app : running
// Next.js : Ready
//
// Le docker-entrypoint.sh doit appliquer
// les migrations au démarrage.
//
// Vérifier le fonctionnement :
//
// curl -i http://127.0.0.1:3002/api/health
//
// Résultat attendu : HTTP 200.
//
// Si mon port est différent de 3002,
// adapter la commande curl.
//
// ==================================================
// PARTIE 3 — RENDRE LE SITE ACCESSIBLE SUR INTERNET
// ==================================================
//
// ÉTAPE 12 — CONFIGURER NGINX
//
// Mon Nginx existe déjà dans le projet MonBlog.
//
// Avant de modifier Nginx, vérifier que le nouveau
// site fonctionne et que son alias est accessible.
//
// docker network inspect monblog_backend
//
// Je dois retrouver mon nouveau conteneur app.
//
// Ensuite :
//
// cd ~/monblog
//
// Faire une sauvegarde :
//
// cp nginx.conf nginx.conf.bak
//
// Ouvrir le fichier :
//
// nano nginx.conf
//
// Chercher :
//
// proxy_pass http://app:3000;
//
// Remplacer par :
//
// proxy_pass http://monvoyage-app:3000;
//
// Si le sujet est Ma Bibliothèque et que j'ai
// choisi l'alias bibliotheque-app :
//
// proxy_pass http://bibliotheque-app:3000;
//
// Faire la modification dans les DEUX blocs :
//
// HTTP
// HTTPS
//
// Ne pas modifier les certificats SSL.
//
// Enregistrer :
//
// CTRL + O
// ENTER
// CTRL + X
//
// ==================================================
// ÉTAPE 13 — RECHARGER NGINX
// ==================================================
//
// Vérifier le nom du conteneur :
//
// docker ps
//
// Tester la configuration :
//
// docker exec monblog-nginx-1 nginx -t
//
// Si le test est réussi :
//
// docker exec monblog-nginx-1 nginx -s reload
//
// Si le test échoue, restaurer la sauvegarde :
//
// cp nginx.conf.bak nginx.conf
//
// Ne pas recharger une configuration invalide.
//
// ==================================================
// ÉTAPE 14 — VÉRIFIER MON SITE SUR INTERNET
// ==================================================
//
// Ouvrir dans le navigateur :
//
// http://pat.infolab.ecam.be:60827
//
// Ou :
//
// https://pat.infolab.ecam.be:64327
//
// Vérifier que c'est bien mon NOUVEAU projet
// et non l'ancien MonBlog.
//
// Tester :
//
// Affichage de la liste.
// Ajout d'un élément.
// Affichage du détail.
// Modification.
// Suppression.
//
// Si tout fonctionne, le déploiement est réussi.
//
// ==================================================
// PARTIE 4 — SI JE DOIS CORRIGER MON PROJET
// ==================================================
//
// DANS VS CODE :
//
// Modifier le code.
//
// npx prettier --write .
// npx prettier --check .
// npx tsc --noEmit
// npm run lint
//
// git add .
// git status
// git diff --cached
// git commit -m "Correction finale"
// git push
//
// SUR GITHUB :
//
// Attendre que GitHub Actions soit vert.
//
// DANS PUTTY :
//
// cd ~/technoweb-examen
// git pull origin main
//
// docker compose -f docker-compose.prod.yaml pull app
// docker compose -f docker-compose.prod.yaml up -d --remove-orphans
// docker compose -f docker-compose.prod.yaml ps
//
// curl -i http://127.0.0.1:3002/api/health
//
// Tester à nouveau le site public.
//
// ==================================================
// PARTIE 5 — REMETTRE MON TRAVAIL AU PROFESSEUR
// ==================================================
//
// Préparer le lien GitHub :
//
// https://github.com/Sabri-ben/technoweb-examen
//
// Préparer le lien du site :
//
// http://pat.infolab.ecam.be:60827
//
// Vérifier que le professeur a accès au dépôt.
//
// Suivre les consignes de remise de l'énoncé.
//
// Ne jamais transmettre .env ou mes mots de passe.
//
// ==================================================
