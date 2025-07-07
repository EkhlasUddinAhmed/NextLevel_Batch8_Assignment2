import mongoose, { Query } from 'mongoose';

class QueryBuilder<T> {
  public modelQuery: Query<T[], T>;
  public query: Record<string, unknown>;
  constructor(modelQuery: Query<T[], T>, query: Record<string, unknown>) {
    this.modelQuery = modelQuery;
    this.query = query;
  }

  search(searchingFields: string[]) {
    const searchTerm = this.query?.searchTerm || '';
    const searchingObject = {
      $or: searchingFields.map((field) => {
        return {
          [field]: { $regex: searchTerm, $options: 'i' },
        };
      }),
    };
    this.modelQuery = this.modelQuery.find(searchingObject);
    return this;
  }

  filter() {
    const queryObj = { ...this.query };
    const excludeSearchingFields = [
      'searchTerm',
      'sort',
      'limit',
      'page',
      'fields',
    ];

    excludeSearchingFields.forEach((el) => delete queryObj[el]);
    this.modelQuery = this.modelQuery.find(queryObj);
    return this;
  }
  sort() {
    const sort =
      (this.query?.sort as string)?.split(',')?.join(' ') || '-createdAt';

    this.modelQuery = this.modelQuery.sort(sort);
    return this;
  }
  paginate() {
    const limit = (this.query?.limit as number) || 3;

    const page = (this.query?.page as number) || 1;
    const skip = (page - 1) * limit;

    this.modelQuery = this.modelQuery.skip(skip).limit(limit);

    return this;
  }
  fields() {
    let fields =
      (this.query?.fields as string)?.split(',')?.join(' ') || '-__v';

    this.modelQuery = this.modelQuery.select(fields as string);
    return this;
  }
  async metadata() {
    const totalQueries = this.modelQuery.getFilter();
    const totalDocuments =
      await this.modelQuery.model.countDocuments(totalQueries);
    const limit = (this.query?.limit as number) || 3;

    const pageNo = (this.query?.page as number) || 1;
    const totalPage = Math.ceil(totalDocuments / limit);

    return {
      totalPage,
      pageNo,
      limit,
      totalDocuments,
    };
  }
}

export default QueryBuilder;
