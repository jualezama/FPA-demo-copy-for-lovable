export interface Data {
    id: number,
    date: Date,
    value: number,
    metric: {
        id: number,
        name: string
    },
    list_items: {
        id: number,
        name: string,
        list_id: number
    } []
}